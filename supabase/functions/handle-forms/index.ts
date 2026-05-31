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

interface NewsletterSubscription {
  email: string;
}

interface ContactSubmission {
  name: string;
  email: string;
  phone?: string;
  message: string;
}

interface ProductNotification {
  productId: string;
  email: string;
}

type FormType = "newsletter" | "contact" | "product-notification";

interface RequestBody {
  type: FormType;
  data: NewsletterSubscription | ContactSubmission | ProductNotification;
}

function badRequest(message: string, details?: unknown) {
  return new Response(
    JSON.stringify({ error: message, details }),
    { status: 400, headers: { ...JSON_HEADERS, ...CORS_HEADERS } },
  );
}

async function sendTelegramNotification(text: string) {
  const telegramToken = Deno.env.get("TELEGRAM_BOT_TOKEN");
  const telegramChatId = Deno.env.get("TELEGRAM_CHAT_ID");

  if (!telegramToken || !telegramChatId) {
    console.warn("Telegram not configured - skipping notification");
    return;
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

    if (!response.ok) {
      const data = await response.json();
      console.error("Telegram sendMessage error", response.status, data);
    } else {
      console.log("Telegram notification sent successfully");
    }
  } catch (e) {
    console.error("Error sending Telegram notification", e);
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
    return badRequest("Invalid JSON body");
  }

  if (!body.type || !body.data) {
    return badRequest("Missing type or data field");
  }

  try {
    switch (body.type) {
      case "newsletter": {
        const { email } = body.data as NewsletterSubscription;
        if (!email || !email.includes("@")) {
          return badRequest("Invalid email address");
        }

        // Проверяем, не подписан ли уже этот email
        const { data: existing } = await supabase
          .from("newsletter_subscriptions")
          .select("id")
          .eq("email", email.toLowerCase().trim())
          .single();

        if (existing) {
          // Обновляем статус на активный, если был отписан
          await supabase
            .from("newsletter_subscriptions")
            .update({ is_active: true })
            .eq("email", email.toLowerCase().trim());

          return new Response(
            JSON.stringify({ success: true, message: "Вы уже подписаны на рассылку" }),
            { status: 200, headers: { ...JSON_HEADERS, ...CORS_HEADERS } },
          );
        }

        // Добавляем новую подписку
        const { error } = await supabase
          .from("newsletter_subscriptions")
          .insert([{ email: email.toLowerCase().trim() }]);

        if (error) {
          console.error("Error inserting newsletter subscription", error);
          return new Response(
            JSON.stringify({ error: "Failed to subscribe" }),
            { status: 500, headers: { ...JSON_HEADERS, ...CORS_HEADERS } },
          );
        }

        // Отправляем уведомление в Telegram
        await sendTelegramNotification(
          `📧 Новая подписка на рассылку\n\nEmail: ${email}`,
        );

        return new Response(
          JSON.stringify({ success: true, message: "Спасибо за подписку!" }),
          { status: 200, headers: { ...JSON_HEADERS, ...CORS_HEADERS } },
        );
      }

      case "contact": {
        const { name, email, phone, message } = body.data as ContactSubmission;
        if (!name || !email || !message) {
          return badRequest("Missing required fields: name, email, message");
        }

        // Сохраняем заявку в базу
        const { error } = await supabase
          .from("contact_submissions")
          .insert([{ name, email, phone, message }]);

        if (error) {
          console.error("Error inserting contact submission", error);
          return new Response(
            JSON.stringify({ error: "Failed to submit form" }),
            { status: 500, headers: { ...JSON_HEADERS, ...CORS_HEADERS } },
          );
        }

        // Отправляем уведомление в Telegram
        const telegramMessage = [
          `📝 Новая заявка с сайта`,
          ``,
          `Имя: ${name}`,
          `Email: ${email}`,
          phone ? `Телефон: ${phone}` : ``,
          ``,
          `Сообщение:`,
          message,
        ]
          .filter(Boolean)
          .join("\n");

        await sendTelegramNotification(telegramMessage);

        return new Response(
          JSON.stringify({ success: true, message: "Спасибо! Мы свяжемся с вами в ближайшее время." }),
          { status: 200, headers: { ...JSON_HEADERS, ...CORS_HEADERS } },
        );
      }

      case "product-notification": {
        const { productId, email } = body.data as ProductNotification;
        if (!productId || !email || !email.includes("@")) {
          return badRequest("Invalid productId or email");
        }

        // Проверяем существование товара
        const { data: product, error: productError } = await supabase
          .from("products")
          .select("id, title, in_stock")
          .eq("id", productId)
          .single();

        if (productError || !product) {
          return badRequest("Product not found");
        }

        // Если товар уже в наличии, не добавляем подписку
        if (product.in_stock) {
          return new Response(
            JSON.stringify({ success: false, message: "Товар уже в наличии" }),
            { status: 200, headers: { ...JSON_HEADERS, ...CORS_HEADERS } },
          );
        }

        // Проверяем, не подписан ли уже этот email на этот товар
        const { data: existing } = await supabase
          .from("product_notifications")
          .select("id")
          .eq("product_id", productId)
          .eq("email", email.toLowerCase().trim())
          .single();

        if (existing) {
          return new Response(
            JSON.stringify({ success: true, message: "Вы уже подписаны на уведомления об этом товаре" }),
            { status: 200, headers: { ...JSON_HEADERS, ...CORS_HEADERS } },
          );
        }

        // Добавляем подписку
        const { error } = await supabase
          .from("product_notifications")
          .insert([{ product_id: productId, email: email.toLowerCase().trim() }]);

        if (error) {
          console.error("Error inserting product notification", error);
          return new Response(
            JSON.stringify({ error: "Failed to subscribe" }),
            { status: 500, headers: { ...JSON_HEADERS, ...CORS_HEADERS } },
          );
        }

        // Отправляем уведомление в Telegram
        await sendTelegramNotification(
          `🔔 Новая подписка на уведомление о товаре\n\nТовар: ${product.title}\nEmail: ${email}`,
        );

        return new Response(
          JSON.stringify({ success: true, message: "Мы уведомим вас, когда товар появится в наличии" }),
          { status: 200, headers: { ...JSON_HEADERS, ...CORS_HEADERS } },
        );
      }

      default:
        return badRequest(`Unknown form type: ${body.type}`);
    }
  } catch (e) {
    console.error("Error processing form", e);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...JSON_HEADERS, ...CORS_HEADERS } },
    );
  }
});

