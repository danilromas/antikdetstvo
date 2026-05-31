import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
};

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, apikey",
};

interface CheckPaymentBody {
  paymentId: string;
}

function badRequest(message: string, details?: unknown) {
  return new Response(
    JSON.stringify({ error: message, details }),
    { status: 400, headers: { ...JSON_HEADERS, ...CORS_HEADERS } },
  );
}

function formatOrderMessage(data: any): string {
  const meta = data?.metadata ?? {};

  const fullName = meta.fullName ?? "—";
  const phone = meta.phone ?? "—";
  const address = meta.address ?? "—";
  const deliveryMethod = meta.deliveryMethod ?? "—";
  const totalPrice = meta.totalPrice ?? data?.amount?.value ?? "—";
  const submittedAt = meta.submittedAt ?? data?.created_at ?? "—";

  // items может быть строкой JSON (из YooKassa metadata) или массивом
  let items: any[] = [];
  if (typeof meta.items === "string") {
    try {
      items = JSON.parse(meta.items);
    } catch (_e) {
      items = [];
    }
  } else if (Array.isArray(meta.items)) {
    items = meta.items;
  }

  const itemsLines = items.map((item: any, index: number) => {
    const title = item.title ?? item.name ?? `Товар #${index + 1}`;
    const quantity = item.quantity ?? 1;
    const price = item.price ?? "—";
    return `• ${title} — ${quantity} шт. × ${price} ₽`;
  });

  const status = data?.status ?? "unknown";
  const paymentId = data?.id ?? "—";

  return [
    `✅ Новый оплаченный заказ`,
    ``,
    `Имя: ${fullName}`,
    `Телефон: ${phone}`,
    `Адрес/комментарий: ${address}`,
    `Доставка: ${deliveryMethod}`,
    ``,
    `Сумма: ${totalPrice} ₽`,
    `Статус оплаты: ${status}`,
    ``,
    `Товары:`,
    ...itemsLines,
    ``,
    `ID платежа: ${paymentId}`,
    `Создан: ${submittedAt}`,
  ].join("\n");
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
  const telegramToken = Deno.env.get("TELEGRAM_BOT_TOKEN");
  const telegramChatId = Deno.env.get("TELEGRAM_CHAT_ID");

  console.log("check-payment called", {
    hasShopId: !!shopId,
    hasSecretKey: !!secretKey,
    hasTelegramToken: !!telegramToken,
    hasTelegramChatId: !!telegramChatId,
  });

  if (!shopId || !secretKey) {
    console.error("Missing YOOKASSA_SHOP_ID / YOOKASSA_SECRET_KEY env");
    return new Response(
      JSON.stringify({
        error: "Payment configuration error",
      }),
      { status: 500, headers: { ...JSON_HEADERS, ...CORS_HEADERS } },
    );
  }

  let body: CheckPaymentBody;
  try {
    body = await req.json();
  } catch (_e) {
    return badRequest("Invalid JSON body");
  }

  if (!body.paymentId) {
    return badRequest("paymentId is required");
  }

  const authString = `${shopId}:${secretKey}`;
  const authHeader = "Basic " + btoa(authString);

  try {
    console.log("Fetching payment from YooKassa for paymentId:", body.paymentId);
    
    // Ограничиваем время ожидания ответа YooKassa
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort("timeout"), 10000);
    
    const yooResponse = await fetch(
      `https://api.yookassa.ru/v3/payments/${encodeURIComponent(body.paymentId)}`,
      {
        method: "GET",
        headers: {
          ...JSON_HEADERS,
          Authorization: authHeader,
        },
        signal: controller.signal,
      },
    );
    
    clearTimeout(timeoutId);

    console.log("YooKassa response status:", yooResponse.status);

    let yooData: any;
    try {
      yooData = await yooResponse.json();
    } catch (jsonError) {
      console.error("Failed to parse YooKassa response as JSON", jsonError);
      const text = await yooResponse.text();
      console.error("Response text:", text);
      return new Response(
        JSON.stringify({
          error: "Failed to parse YooKassa response",
          status: yooResponse.status,
        }),
        { status: 502, headers: { ...JSON_HEADERS, ...CORS_HEADERS } },
      );
    }

    if (!yooResponse.ok) {
      console.error("YooKassa check payment error", yooResponse.status, yooData);
      return new Response(
        JSON.stringify({
          error: "Failed to check payment",
          details: yooData,
        }),
        { status: 502, headers: { ...JSON_HEADERS, ...CORS_HEADERS } },
      );
    }

    const status = yooData?.status;
    console.log("Payment status:", status, "Telegram configured:", !!(telegramToken && telegramChatId));

    // Отправляем уведомление в Telegram при любом статусе
    if (telegramToken && telegramChatId) {
      let text: string;
      
      if (status === "succeeded") {
        // Для успешной оплаты используем полное сообщение
        text = formatOrderMessage(yooData);
      } else {
        // Для других статусов отправляем уведомление о статусе
        const meta = yooData?.metadata ?? {};
        const fullName = meta.fullName ?? "—";
        const phone = meta.phone ?? "—";
        const totalPrice = meta.totalPrice ?? yooData?.amount?.value ?? "—";
        const paymentId = yooData?.id ?? "—";
        
        const statusEmoji = {
          pending: "⏳",
          canceled: "❌",
          waiting_for_capture: "⏸️",
          succeeded: "✅",
        }[status] || "ℹ️";
        
        text = [
          `${statusEmoji} Обновление статуса платежа`,
          ``,
          `Статус: ${status}`,
          `Имя: ${fullName}`,
          `Телефон: ${phone}`,
          `Сумма: ${totalPrice} ₽`,
          `ID платежа: ${paymentId}`,
        ].join("\n");
      }
      
      console.log("Sending Telegram message, text length:", text.length);

      try {
        console.log("Attempting to send Telegram message...");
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

        let tgData: any;
        try {
          tgData = await tgResp.json();
        } catch (jsonError) {
          console.error("Failed to parse Telegram response as JSON", jsonError);
          const text = await tgResp.text();
          console.error("Telegram response text:", text);
          // Не прерываем выполнение, просто логируем ошибку
        }

        if (!tgResp.ok) {
          console.error("Telegram sendMessage error", tgResp.status, tgData);
        } else {
          console.log("Telegram message sent successfully");
        }
      } catch (e) {
        console.error("Error while sending Telegram message", e);
        // Не прерываем выполнение функции из-за ошибки Telegram
      }
    } else {
      console.error("Telegram not configured - missing token or chat_id", {
        hasToken: !!telegramToken,
        hasChatId: !!telegramChatId,
      });
    }

    console.log("Returning success response with status:", status);
    return new Response(
      JSON.stringify({
        status,
      }),
      { status: 200, headers: { ...JSON_HEADERS, ...CORS_HEADERS } },
    );
  } catch (e) {
    console.error("Error while checking payment", e);
    const errorMessage = e instanceof Error ? e.message : String(e);
    return new Response(
      JSON.stringify({
        error: "Internal payment error",
        details: errorMessage,
      }),
      { status: 500, headers: { ...JSON_HEADERS, ...CORS_HEADERS } },
    );
  }
});


