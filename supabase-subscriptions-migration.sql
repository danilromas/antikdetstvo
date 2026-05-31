-- Миграция для создания таблиц подписок и форм
-- Выполните этот SQL в SQL Editor вашего Supabase проекта

-- 1. Таблица подписок на новости (email рассылка)
CREATE TABLE IF NOT EXISTS newsletter_subscriptions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  subscribed_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  is_active BOOLEAN DEFAULT true
);

-- Индекс для быстрого поиска по email
CREATE INDEX IF NOT EXISTS idx_newsletter_email ON newsletter_subscriptions(email);

-- 2. Таблица обратной связи (контактная форма)
CREATE TABLE IF NOT EXISTS contact_submissions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  message TEXT NOT NULL,
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  is_read BOOLEAN DEFAULT false
);

-- Индекс для сортировки по дате
CREATE INDEX IF NOT EXISTS idx_contact_submitted_at ON contact_submissions(submitted_at DESC);

-- 3. Таблица подписок на уведомления о появлении товара в наличии
CREATE TABLE IF NOT EXISTS product_notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID NOT NULL,
  email TEXT NOT NULL,
  subscribed_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  notified_at TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN DEFAULT true,
  -- Уникальность: один email может подписаться на один товар только один раз
  UNIQUE(product_id, email)
);

-- Индекс для быстрого поиска подписок по товару
CREATE INDEX IF NOT EXISTS idx_product_notifications_product_id ON product_notifications(product_id);
CREATE INDEX IF NOT EXISTS idx_product_notifications_email ON product_notifications(email);
CREATE INDEX IF NOT EXISTS idx_product_notifications_active ON product_notifications(is_active) WHERE is_active = true;

-- Включение Row Level Security (RLS)
ALTER TABLE newsletter_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_notifications ENABLE ROW LEVEL SECURITY;

-- Политики: все могут читать и добавлять данные (для простоты)
-- В продакшене рекомендуется настроить более строгие политики

-- Newsletter subscriptions
CREATE POLICY "Anyone can read newsletter subscriptions"
  ON newsletter_subscriptions FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert newsletter subscriptions"
  ON newsletter_subscriptions FOR INSERT
  WITH CHECK (true);

-- Contact submissions
CREATE POLICY "Anyone can read contact submissions"
  ON contact_submissions FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert contact submissions"
  ON contact_submissions FOR INSERT
  WITH CHECK (true);

-- Product notifications
CREATE POLICY "Anyone can read product notifications"
  ON product_notifications FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert product notifications"
  ON product_notifications FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update product notifications"
  ON product_notifications FOR UPDATE
  USING (true);

