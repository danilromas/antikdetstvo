# Деплой: фронт на reg.ru, сервер на Vercel, база Neon

Схема: **фронт** (reg.ru) → запросы к **серверу** (Vercel, папка `server/yookassa-proxy`) → **Neon** (товары). Один проект на Vercel, без отдельных проектов.

---

## 1. База Neon

1. Зайди на [neon.tech](https://neon.tech), создай проект.
2. В проекте открой **Connection string**, скопируй строку (типа `postgresql://user:pass@ep-xxx.neon.tech/neondb?sslmode=require`).
3. В Neon открой **SQL Editor** и выполни скрипт из **`scripts/schema.sql`** (создаётся таблица `products`).

---

## 2. Сервер на Vercel (папка `server/yookassa-proxy`)

На Vercel задеплоен именно этот сервер (YooKassa + API товаров).

1. В [vercel.com](https://vercel.com) открой проект этого сервера → **Settings** → **Environment Variables**.
2. Добавь переменную:
   - **Name:** `DATABASE_URL`
   - **Value:** connection string из Neon (шаг 1.2).
3. Сохрани и сделай **Redeploy**.

Узнай и запомни **URL сервера** (например `https://твой-проект.vercel.app`) — он нужен для сборки фронта.

---

## 3. Фронт на reg.ru

Фронт собирается у тебя и выкладывается на reg.ru. При сборке нужно указать URL сервера, чтобы каталог и админка ходили в API товаров.

1. В **корне репозитория** (рядом с `src/`) создай или отредактируй **`.env`** для сборки:
   ```env
   VITE_API_URL=https://твой-проект.vercel.app
   ```
   Подставь свой URL сервера с Vercel (без слэша в конце).

2. Собери фронт:
   ```bash
   npm run build
   ```

3. Выложи содержимое папки **`dist/`** на reg.ru как обычно.

Фото товаров из админки сохраняются **в базе Neon** (в поле `image`), отдельная загрузка на хостинг не нужна.

Без `VITE_API_URL` запросы к API будут уходить на тот же домен, что и сайт (reg.ru), и каталог не заработает — поэтому переменная обязательна.

---

## 4. Перенос товаров в Neon (один раз)

После создания таблицы и настройки `DATABASE_URL` на Vercel:

1. В **корне** проекта в **`.env`** добавь (если ещё нет):
   ```env
   DATABASE_URL=postgresql://...connection string из Neon...
   ```

2. Выполни один раз:
   ```bash
   node scripts/seed-neon.mjs
   ```
   Скрипт возьмёт товары из `src/data/products.json` и загрузит их в Neon.

---

## 5. Что где лежит

- **Фронт (reg.ru):** собирается из корня (`npm run build`), выкладывается `dist/`. В сборку подставляется `VITE_API_URL` — URL сервера на Vercel.
- **Картинки товаров:** в админке выбираете файл → сохраняется в Neon (поле `image`), на сайте показывается сразу после сохранения товара. Можно также вставить обычный URL.
- **Сервер (Vercel):** папка **`server/yookassa-proxy`** — YooKassa и API товаров (Neon): `GET/POST /api/products`, …
- **База:** Neon, таблица `products` по `scripts/schema.sql`.

Папки **`api/`** в корне репозитория нет — API товаров встроен в сервер в `server/yookassa-proxy`.

---

## 6. Чек-лист

- [ ] В Neon создана таблица (`scripts/schema.sql`), скопирован connection string.
- [ ] В проекте сервера на Vercel добавлена переменная `DATABASE_URL`, сделан Redeploy.
- [ ] При сборке фронта задан `VITE_API_URL=https://твой-сервер.vercel.app`, собран `dist/` и выложен на reg.ru.
- [ ] Один раз выполнен `node scripts/seed-neon.mjs` (или товары добавлены через админку).
- [ ] На сайте с reg.ru проверено: каталог грузится, в админке можно править товары и загружать фото с компьютера.

После этого всё работает без отдельных проектов на Vercel: один сервер на Vercel, фронт на reg.ru, база на Neon.
