-- Таблица products для Neon.tech
-- Где: console.neon.tech → проект → SQL Editor. Вставь скрипт и нажми Run.
--
-- Если ошибка:
-- • "permission denied" — проверь, что выбран нужный проект и ветка (branch).
-- • "relation already exists" — таблица уже есть, можно не создавать заново.
-- 1) Создание таблицы
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL DEFAULT '',
  price NUMERIC(10,2) NOT NULL DEFAULT 0,
  description TEXT NOT NULL DEFAULT '',
  image TEXT NOT NULL DEFAULT '',
  full_description TEXT,
  in_stock BOOLEAN NOT NULL DEFAULT true,
  category TEXT,
  is_glass BOOLEAN DEFAULT true,
  is_unbreakable BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2) Если таблица уже создана: добавить updated_at и поправить тип price (для импорта "4000.00")
ALTER TABLE products ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();
ALTER TABLE products ALTER COLUMN price TYPE NUMERIC(10,2) USING price::numeric;

-- 3) Индекс (опционально)
CREATE INDEX IF NOT EXISTS idx_products_created_at ON products (created_at DESC);

-- 4) Подписки на уведомления по товарам (email → товар)
-- Используется сервером, чтобы уведомлять при появлении в наличии.
CREATE TABLE IF NOT EXISTS product_watch_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  unsub_token TEXT NOT NULL UNIQUE,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  notified_at TIMESTAMPTZ
);

-- Один активный "watch" на (товар, email)
CREATE UNIQUE INDEX IF NOT EXISTS uniq_product_watch_product_email
  ON product_watch_subscriptions (product_id, email);

CREATE INDEX IF NOT EXISTS idx_product_watch_active_by_product
  ON product_watch_subscriptions (product_id)
  WHERE active = true AND notified_at IS NULL;

-- Telegram-подписки (опциональный ник/контакт для связи в ТГ)
ALTER TABLE product_watch_subscriptions
  ADD COLUMN IF NOT EXISTS telegram TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS uniq_product_watch_product_telegram
  ON product_watch_subscriptions (product_id, telegram)
  WHERE telegram IS NOT NULL;

-- chat_id пользователя Telegram (для автоматической рассылки ботом)
ALTER TABLE product_watch_subscriptions
  ADD COLUMN IF NOT EXISTS telegram_chat_id BIGINT;
