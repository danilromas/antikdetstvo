-- Миграция для создания таблицы товаров в Supabase
-- Выполните этот SQL в SQL Editor вашего Supabase проекта

-- Создание таблицы products
CREATE TABLE IF NOT EXISTS products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  price NUMERIC(10, 2) NOT NULL,
  description TEXT NOT NULL,
  image TEXT NOT NULL,
  full_description TEXT,
  in_stock BOOLEAN DEFAULT true,
  category TEXT,
  -- Новые поля для фильтров по типу игрушки
  is_glass BOOLEAN DEFAULT false,
  is_unbreakable BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Создание индекса для быстрого поиска по категории
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);

-- Создание индекса для сортировки по дате создания
CREATE INDEX IF NOT EXISTS idx_products_created_at ON products(created_at DESC);

-- Включение Row Level Security (RLS) для безопасности
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Политика: все могут читать товары
CREATE POLICY "Anyone can read products"
  ON products FOR SELECT
  USING (true);

-- Политика: только аутентифицированные пользователи могут добавлять товары
-- ВАЖНО: Для простоты мы разрешаем всем добавлять/изменять/удалять товары
-- В продакшене рекомендуется настроить аутентификацию и более строгие политики
CREATE POLICY "Anyone can insert products"
  ON products FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update products"
  ON products FOR UPDATE
  USING (true);

CREATE POLICY "Anyone can delete products"
  ON products FOR DELETE
  USING (true);

-- Функция для автоматического обновления updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = TIMEZONE('utc'::text, NOW());
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Триггер для автоматического обновления updated_at
CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Комментарии к таблице и колонкам
COMMENT ON TABLE products IS 'Таблица товаров магазина';
COMMENT ON COLUMN products.id IS 'Уникальный идентификатор товара';
COMMENT ON COLUMN products.title IS 'Название товара';
COMMENT ON COLUMN products.price IS 'Цена товара в рублях';
COMMENT ON COLUMN products.description IS 'Краткое описание товара';
COMMENT ON COLUMN products.image IS 'URL изображения товара';
COMMENT ON COLUMN products.full_description IS 'Полное описание товара';
COMMENT ON COLUMN products.in_stock IS 'Наличие товара на складе';
COMMENT ON COLUMN products.category IS 'Категория/коллекция товара';
COMMENT ON COLUMN products.is_glass IS 'Стеклянная игрушка';
COMMENT ON COLUMN products.is_unbreakable IS 'Небьющаяся игрушка';

