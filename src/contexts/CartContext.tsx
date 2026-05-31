import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { Product } from "./ProductsContext";

interface CartItem {
  product: Product;
  quantity: number;
  materialChoice?: "glass" | "unbreakable" | null;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product, quantity?: number, materialChoice?: "glass" | "unbreakable" | null) => void;
  removeFromCart: (productId: string, materialChoice?: "glass" | "unbreakable" | null | undefined) => void;
  updateQuantity: (productId: string, quantity: number, materialChoice?: "glass" | "unbreakable" | null | undefined) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem("antik-cart");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem("antik-cart", JSON.stringify(items));
  }, [items]);

  const addToCart = (product: Product, quantity = 1, materialChoice: "glass" | "unbreakable" | null = null) => {
    setItems((prev) => {
      const existing = prev.find(
        (item) =>
          item.product.id === product.id &&
          (item.materialChoice ?? null) === (materialChoice ?? null)
      );
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id &&
          (item.materialChoice ?? null) === (materialChoice ?? null)
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity, materialChoice }];
    });
  };

  const removeFromCart = (productId: string, materialChoice?: "glass" | "unbreakable" | null) => {
    setItems((prev) =>
      prev.filter(
        (item) =>
          item.product.id !== productId ||
          (materialChoice !== undefined &&
            (item.materialChoice ?? null) !== (materialChoice ?? null))
      )
    );
  };

  const updateQuantity = (productId: string, quantity: number, materialChoice?: "glass" | "unbreakable" | null) => {
    if (quantity <= 0) {
      removeFromCart(productId, materialChoice);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.product.id === productId &&
        (materialChoice === undefined ||
          (item.materialChoice ?? null) === (materialChoice ?? null))
          ? { ...item, quantity }
          : item
      )
    );
  };

  const clearCart = () => setItems([]);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
};
