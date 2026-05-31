import { supabase } from '@/lib/supabase';
import { Product } from '@/contexts/ProductsContext';

// Интерфейс для данных из базы (snake_case)
interface ProductDB {
  id: string;
  title: string;
  price: number;
  description: string;
  image: string;
  full_description?: string | null;
  in_stock: boolean;
  category?: string | null;
  is_glass?: boolean | null;
  is_unbreakable?: boolean | null;
  created_at?: string;
  updated_at?: string;
}

// Преобразование из snake_case в camelCase
const dbToProduct = (db: ProductDB): Product => ({
  id: db.id,
  title: db.title,
  price: typeof db.price === 'string' ? parseFloat(db.price) : db.price,
  description: db.description,
  image: db.image,
  fullDescription: db.full_description || undefined,
  inStock: db.in_stock,
  category: db.category || undefined,
  isGlass: db.is_glass ?? false,
  isUnbreakable: db.is_unbreakable ?? false,
});

// Преобразование из camelCase в snake_case
const productToDB = (product: Omit<Product, 'id'> | Partial<Product>): Partial<ProductDB> => ({
  title: product.title,
  price: product.price,
  description: product.description,
  image: product.image,
  full_description: product.fullDescription,
  in_stock: product.inStock,
  category: product.category,
  is_glass: product.isGlass,
  is_unbreakable: product.isUnbreakable,
});

export const productsApi = {
  // Получить все товары
  async getAll(): Promise<Product[]> {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching products:', error);
      throw error;
    }

    return (data || []).map(dbToProduct);
  },

  // Получить товар по ID
  async getById(id: string): Promise<Product | null> {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Error fetching product:', error);
      return null;
    }

    return data ? dbToProduct(data) : null;
  },

  // Добавить товар
  async create(product: Omit<Product, 'id'>): Promise<Product> {
    const dbProduct = productToDB(product) as Omit<ProductDB, 'id'>;
    
    const { data, error } = await supabase
      .from('products')
      .insert([dbProduct])
      .select()
      .single();

    if (error) {
      console.error('Error creating product:', error);
      throw error;
    }

    return dbToProduct(data);
  },

  // Обновить товар
  async update(id: string, updates: Partial<Product>): Promise<Product> {
    const dbUpdates = productToDB(updates);
    
    const { data, error } = await supabase
      .from('products')
      .update(dbUpdates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating product:', error);
      throw error;
    }

    return dbToProduct(data);
  },

  // Удалить товар
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting product:', error);
      throw error;
    }
  },
};

