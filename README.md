# АНТИК.Детство — интернет-магазин ёлочных игрушек

Интернет-магазин фабрики ёлочных игрушек: каталог винтажных и современных игрушек, коллекции, подарочные наборы, корзина и онлайн-оплата через ЮKassa с уведомлениями о заказах в Telegram.

## Возможности

- Каталог с фильтрами, страницы коллекций и товаров
- Корзина и оформление заказа
- **Онлайн-оплата через ЮKassa:** отдельный Node.js-сервис создаёт платёж, редиректит на страницу оплаты и принимает вебхук об успешной оплате
- Уведомления о новых оплаченных заказах в Telegram
- Личный кабинет покупателя и админ-панель
- Адаптивная вёрстка, SEO-метатеги

## Стек

**Frontend:** React · TypeScript · Vite · Tailwind CSS · shadcn/ui · React Router · TanStack Query · react-hook-form + zod  
**Backend:** Supabase (БД, авторизация) · Node.js-proxy для ЮKassa (`server/yookassa-proxy`) · Telegram Bot API  

## Запуск

```bash
npm install
npm run dev
```

Переменные окружения и настройка бэкенда — в [`BACKEND_SETUP.md`](./BACKEND_SETUP.md), деплой — в [`DEPLOY.md`](./DEPLOY.md).

## Оплата (ЮKassa)

1. В `server/yookassa-proxy` установить зависимости и создать `.env` с `YOOKASSA_SHOP_ID`, `YOOKASSA_SECRET_KEY`, `PUBLIC_RETURN_URL`.
2. Для уведомлений в Telegram добавить `TELEGRAM_BOT_TOKEN` и `TELEGRAM_CHAT_ID`, в кабинете ЮKassa настроить вебхук на `https://адрес-proxy/yookassa-webhook`.
3. Запустить proxy (`npm run dev`) или задеплоить на любой Node-хостинг.
4. В основном проекте указать `VITE_PAYMENT_SERVER_URL=https://адрес-proxy`.

---

Автор: [Данил Ромашкан](https://github.com/danilromas)
