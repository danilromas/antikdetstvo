import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

type DeliveryMethod = "pickup" | "post" | "yandex" | "cdek";

interface OrderItem {
  id: string;
  title: string;
  price: number;
  quantity: number;
}

interface CreatePaymentBody {
  fullName: string;
  address: string;
  deliveryMethod: DeliveryMethod;
  phone: string;
  totalPrice: number;
  items: {
    product: {
      id: string;
      title: string;
      price: number;
    };
    quantity: number;
  }[];
  submittedAt: string;
}

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
};

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, apikey",
};

function badRequest(message: string, details?: unknown) {
  return new Response(
    JSON.stringify({ error: message, details }),
    { status: 400, headers: { ...JSON_HEADERS, ...CORS_HEADERS } },
  );
}

function formatOrderDraftMessage(body: CreatePaymentBody, items: OrderItem[], paymentId?: string) {
  const lines = [
    "📝 Новая заявка на оплату",
    "",
    `Имя: ${body.fullName}`,
    `Телефон: ${body.phone}`,
    `Доставка: ${body.deliveryMethod}`,
    `Адрес: ${body.address}`,
    "",
    `Сумма: ${body.totalPrice} ₽`,
    "",
    "Товары:",
    ...items.map((item) => `• ${item.title} — ${item.quantity} шт. × ${item.price} ₽`),
  ];

  if (paymentId) {
    lines.push("", `ID платежа: ${paymentId}`);
  }

  return lines.join("\n");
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

  const shopId = Deno.env.get("YOOKASSA_SHOP_ID");
  const secretKey = Deno.env.get("YOOKASSA_SECRET_KEY");
  const publicSiteUrl = Deno.env.get("PUBLIC_SITE_URL");
  const telegramToken = Deno.env.get("TELEGRAM_BOT_TOKEN");
  const telegramChatId = Deno.env.get("TELEGRAM_CHAT_ID");

  console.log("create-payment called", {
    hasShopId: !!shopId,
    hasSecretKey: !!secretKey,
    hasPublicSiteUrl: !!publicSiteUrl,
    hasTelegramToken: !!telegramToken,
    hasTelegramChatId: !!telegramChatId,
  });

  if (!shopId || !secretKey || !publicSiteUrl) {
    console.error("Missing YOOKASSA_SHOP_ID / YOOKASSA_SECRET_KEY / PUBLIC_SITE_URL env");
    return new Response(
      JSON.stringify({
        error: "Payment configuration error",
      }),
      { status: 500, headers: { ...JSON_HEADERS, ...CORS_HEADERS } },
    );
  }

  let body: CreatePaymentBody;

  try {
    body = await req.json();
  } catch (_e) {
    return badRequest("Invalid JSON body");
  }

  if (!body.fullName || !body.phone || !body.totalPrice || !Array.isArray(body.items)) {
    return badRequest("Missing required order fields");
  }

  if (body.items.length === 0) {
    return badRequest("Order must contain at least one item");
  }

  const amount = Number(body.totalPrice);
  if (Number.isNaN(amount) || amount <= 0) {
    return badRequest("Invalid totalPrice");
  }

  const flatItems: OrderItem[] = body.items.map((item) => ({
    id: item.product.id,
    title: item.product.title,
    price: item.product.price,
    quantity: item.quantity,
  }));

  const description = `Заказ с сайта Антик Магия Детства: ${body.fullName}, ${body.phone}`;

  const idempotenceKey = crypto.randomUUID();
  const authString = `${shopId}:${secretKey}`;
  const authHeader = "Basic " + btoa(authString);

  const returnUrl = `${publicSiteUrl.replace(/\/+$/, "")}/#/payment-result`;

  try {
    // Ограничиваем время ожидания ответа YooKassa, чтобы Supabase не падал с 504 по таймауту
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort("timeout"), 8000);

    const yooResponse = await fetch("https://api.yookassa.ru/v3/payments", {
      method: "POST",
      headers: {
        ...JSON_HEADERS,
        Authorization: authHeader,
        "Idempotence-Key": idempotenceKey,
      },
      body: JSON.stringify({
        amount: {
          value: amount.toFixed(2),
          currency: "RUB",
        },
        capture: true,
        description,
        confirmation: {
          type: "redirect",
          return_url: returnUrl,
        },
        metadata: {
          fullName: body.fullName,
          phone: body.phone,
          address: body.address,
          deliveryMethod: body.deliveryMethod,
          totalPrice: amount,
          items: flatItems,
          submittedAt: body.submittedAt,
        },
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const yooData = await yooResponse.json();

    if (!yooResponse.ok) {
      console.error("YooKassa create payment error", yooResponse.status, yooData);
      return new Response(
        JSON.stringify({
          error: "Failed to create payment",
          details: yooData,
        }),
        { status: 502, headers: { ...JSON_HEADERS, ...CORS_HEADERS } },
      );
    }

    const confirmationUrl = yooData?.confirmation?.confirmation_url;
    const paymentId = yooData?.id;

    if (!confirmationUrl || !paymentId) {
      console.error("Unexpected YooKassa response shape", yooData);
      return new Response(
        JSON.stringify({
          error: "Unexpected payment gateway response",
        }),
        { status: 502, headers: { ...JSON_HEADERS, ...CORS_HEADERS } },
      );
    }

    // Отправляем "новую заявку" в Telegram сразу после успешного создания платежа в YooKassa
    if (telegramToken && telegramChatId) {
      const text = formatOrderDraftMessage(body, flatItems, paymentId);
      console.log("Preparing to send Telegram draft, text length:", text.length);

      try {
        console.log("Sending Telegram draft for new order...");
        const tgResp = await fetch(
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

        console.log("Telegram API response status:", tgResp.status);

        if (!tgResp.ok) {
          let tgData: any;
          try {
            tgData = await tgResp.json();
          } catch {
            tgData = await tgResp.text();
          }
          console.error("Telegram draft send error", tgResp.status, tgData);
        } else {
          const tgData = await tgResp.json();
          console.log("Telegram draft sent successfully", tgData);
        }
      } catch (e) {
        console.error("Telegram draft error", e);
      }
    } else {
      console.error("Telegram not configured for create-payment - missing token or chat_id", {
        hasToken: !!telegramToken,
        hasChatId: !!telegramChatId,
      });
    }

    return new Response(
      JSON.stringify({
        confirmationUrl,
        paymentId,
      }),
      { status: 200, headers: { ...JSON_HEADERS, ...CORS_HEADERS } },
    );
  } catch (e) {
    console.error("Error while creating payment", e);
    return new Response(
      JSON.stringify({
        error: "Internal payment error",
      }),
      { status: 500, headers: { ...JSON_HEADERS, ...CORS_HEADERS } },
    );
  }
});


