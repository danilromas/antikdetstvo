import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
};

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, apikey",
};

interface RequestBody {
  productId: string;
}

async function sendEmailNotification(email: string, productTitle: string, productUrl: string) {
  // Здесь можно интегрировать с email сервисом (Resend, SendGrid и т.д.)
  // Пока просто логируем - можно добавить реальную отправку email позже
  console.log(`Would send email to ${email} about product ${productTitle}`);
  
  // Для простоты можно использовать простой SMTP или сервис типа Resend
  // Пример с Resend (нужно добавить RESEND_API_KEY в env):
  /*
  const resendApiKey = Deno.env.get("RESEND_API_KEY");
  if (resendApiKey) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "noreply@yourdomain.com",
        to: email,
        subject: `Товар "${productTitle}" появился в наличии!`,
        html: `
          <h2>Отличные новости!</h2>
          <p>Товар "${productTitle}" снова доступен для заказа.</p>
          <p><a href="${productUrl}">Перейти к товару</a></p>
        `,
      }),
    });
    return response.ok;
  }
  */
  
  return true;
}

async function sendTelegramNotification(text: string) {
  const telegramToken = Deno.env.get("TELEGRAM_BOT_TOKEN");
  const telegramChatId = Deno.env.get("TELEGRAM_CHAT_ID");

  if (!telegramToken || !telegramChatId) {
    console.warn("Telegram not configured - skipping notification");
    return false;
  }

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${telegramToken}/sendMessage`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          chat_id: telegramChatId,
          text,
        }),
      },
    );

    return response.ok;
  } catch (e) {
    console.error("Error sending Telegram notification", e);
    return false;
  }
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { status: 200, headers: CORS_HEADERS });
  }

  if (req.method !== "POST") {
    return new Response("Method Not Allowed", {
      status: 405,
      headers: CORS_HEADERS,
    });
  }

  // В Supabase Edge Functions эти переменные доступны автоматически
  const supabaseUrl = Deno.env.get("SUPABASE_URL") || Deno.env.get("SUPABASE_PROJECT_URL");
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || Deno.env.get("SUPABASE_ANON_KEY");
  const publicSiteUrl = Deno.env.get("PUBLIC_SITE_URL") || "https://your-site.com";

  if (!supabaseUrl || !supabaseServiceKey) {
    console.error("Missing Supabase credentials", {
      hasUrl: !!supabaseUrl,
      hasKey: !!supabaseServiceKey,
    });
    return new Response(
      JSON.stringify({ error: "Server configuration error" }),
      { status: 500, headers: { ...JSON_HEADERS, ...CORS_HEADERS } },
    );
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  let body: RequestBody;
  try {
    body = await req.json();
  } catch (_e) {
    return new Response(
      JSON.stringify({ error: "Invalid JSON body" }),
      { status: 400, headers: { ...JSON_HEADERS, ...CORS_HEADERS } },
    );
  }

  if (!body.productId) {
    return new Response(
      JSON.stringify({ error: "productId is required" }),
      { status: 400, headers: { ...JSON_HEADERS, ...CORS_HEADERS } },
    );
  }

  try {
    // Получаем информацию о товаре
    const { data: product, error: productError } = await supabase
      .from("products")
      .select("id, title, in_stock")
      .eq("id", body.productId)
      .single();

    if (productError || !product) {
      return new Response(
        JSON.stringify({ error: "Product not found" }),
        { status: 404, headers: { ...JSON_HEADERS, ...CORS_HEADERS } },
      );
    }

    if (!product.in_stock) {
      return new Response(
        JSON.stringify({ error: "Product is not in stock" }),
        { status: 400, headers: { ...JSON_HEADERS, ...CORS_HEADERS } },
      );
    }

    // Получаем все активные подписки на этот товар
    const { data: subscriptions, error: subsError } = await supabase
      .from("product_notifications")
      .select("id, email, notified_at")
      .eq("product_id", body.productId)
      .eq("is_active", true)
      .is("notified_at", null); // Только те, кому еще не отправляли уведомление

    if (subsError) {
      console.error("Error fetching subscriptions", subsError);
      return new Response(
        JSON.stringify({ error: "Failed to fetch subscriptions" }),
        { status: 500, headers: { ...JSON_HEADERS, ...CORS_HEADERS } },
      );
    }

    if (!subscriptions || subscriptions.length === 0) {
      return new Response(
        JSON.stringify({ success: true, message: "No active subscriptions found" }),
        { status: 200, headers: { ...JSON_HEADERS, ...CORS_HEADERS } },
      );
    }

    const productUrl = `${publicSiteUrl}/#/product/${body.productId}`;
    let successCount = 0;
    let failCount = 0;

    // Отправляем уведомления каждому подписчику
    for (const subscription of subscriptions) {
      try {
        // Отправляем email (если настроен)
        await sendEmailNotification(
          subscription.email,
          product.title,
          productUrl,
        );

        // Отправляем уведомление в Telegram для вас
        await sendTelegramNotification(
          `📦 Товар "${product.title}" появился в наличии!\n\nОтправлено уведомление: ${subscription.email}`,
        );

        // Помечаем подписку как обработанную
        await supabase
          .from("product_notifications")
          .update({ notified_at: new Date().toISOString(), is_active: false })
          .eq("id", subscription.id);

        successCount++;
      } catch (error) {
        console.error(`Error sending notification to ${subscription.email}`, error);
        failCount++;
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `Notifications sent: ${successCount} success, ${failCount} failed`,
        sent: successCount,
        failed: failCount,
      }),
      { status: 200, headers: { ...JSON_HEADERS, ...CORS_HEADERS } },
    );
  } catch (e) {
    console.error("Error processing notifications", e);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...JSON_HEADERS, ...CORS_HEADERS } },
    );
  }
});

