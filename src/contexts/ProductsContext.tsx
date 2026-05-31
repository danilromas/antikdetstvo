import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import productsSeed from "@/data/products.json";

export interface Product {
  id: string;
  title: string;
  price: number;
  description: string;
  image: string;
  fullDescription?: string;
  inStock: boolean;
  category?: string;
  isGlass?: boolean;
  isUnbreakable?: boolean;
}

interface ProductsContextType {
  products: Product[];
  loading: boolean;
  error: string | null;
  addProduct: (product: Omit<Product, "id">) => Promise<void>;
  updateProduct: (id: string, product: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  getProductById: (id: string) => Product | undefined;
  refreshProducts: () => Promise<void>;
}

const ProductsContext = createContext<ProductsContextType | undefined>(undefined);

// URL сервера на Vercel (YooKassa + API товаров). Задаётся при сборке: VITE_API_URL=https://твой-проект.vercel.app
const API_BASE = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

async function apiFetch(path: string, options?: RequestInit) {
  const url = `${API_BASE}/api${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });
  if (!res.ok && res.status !== 204) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const ProductsProvider = ({ children }: { children: ReactNode }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch("/products");
      if (Array.isArray(data)) {
        setProducts(data);
        return;
      }
      throw new Error("Invalid response");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Ошибка загрузки товаров";
      setError(message);
      setProducts(productsSeed as unknown as Product[]);
    } finally {
      setLoading(false);
    }
  };

  const refreshProducts = async () => {
    await loadProducts();
  };

  const addProduct = async (product: Omit<Product, "id">) => {
    const data = await apiFetch("/products", {
      method: "POST",
      body: JSON.stringify(product),
    });
    if (data) setProducts((prev) => [data, ...prev]);
  };

  const updateProduct = async (id: string, updates: Partial<Product>) => {
    const data = await apiFetch(`/products/${id}`, {
      method: "PATCH",
      body: JSON.stringify(updates),
    });
    if (data) setProducts((prev) => prev.map((p) => (p.id === id ? data : p)));
  };

  const deleteProduct = async (id: string) => {
    await apiFetch(`/products/${id}`, { method: "DELETE" });
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const getProductById = (id: string) => products.find((p) => p.id === id);

  return (
    <ProductsContext.Provider
      value={{
        products,
        loading,
        error,
        addProduct,
        updateProduct,
        deleteProduct,
        getProductById,
        refreshProducts,
      }}
    >
      {children}
    </ProductsContext.Provider>
  );
};

export const useProducts = () => {
  const context = useContext(ProductsContext);
  if (!context) throw new Error("useProducts must be used within ProductsProvider");
  return context;
};
