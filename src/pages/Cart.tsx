import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Cart = () => {
  const { items, updateQuantity, removeFromCart, clearCart, totalPrice } = useCart();
  const navigate = useNavigate();
  const { user } = useAuth();

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow flex items-center justify-center px-4">
          <div className="text-center">
            <h1 className="text-3xl font-serif font-bold mb-4">Корзина пуста</h1>
            <p className="text-muted-foreground mb-6">
              Добавьте товары из каталога
            </p>
            <Button onClick={() => navigate("/catalog")}>Перейти в каталог</Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow py-16 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-4xl font-serif font-bold">Корзина</h1>
            <Button variant="outline" onClick={clearCart}>
              Очистить корзину
            </Button>
          </div>

          <div className="space-y-6 mb-8">
            {items.map((item) => {
              const materialLabel =
                item.materialChoice === "glass"
                  ? "Стеклянная игрушка"
                  : item.materialChoice === "unbreakable"
                  ? "Небьющаяся игрушка"
                  : item.product.isGlass
                  ? "Стеклянная игрушка"
                  : item.product.isUnbreakable
                  ? "Небьющаяся игрушка"
                  : null;

              return (
              <div
                key={`${item.product.id}-${item.materialChoice ?? "default"}`}
                className="flex gap-4 p-4 bg-card rounded-lg border"
              >
                <img
                  src={item.product.image}
                  alt={item.product.title}
                  className="w-24 h-24 object-cover rounded"
                />
                
                <div className="flex-grow">
                  <h3 className="font-serif font-semibold text-lg mb-1">
                    {item.product.title}
                  </h3>
                  {materialLabel && (
                    <p className="text-xs text-muted-foreground mb-1">
                      {materialLabel}
                    </p>
                  )}
                  <p className="text-accent font-semibold mb-3">
                    {item.product.price} ₽
                  </p>
                  
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() =>
                        updateQuantity(item.product.id, item.quantity - 1, item.materialChoice)
                      }
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="w-12 text-center font-semibold">
                      {item.quantity}
                    </span>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() =>
                        updateQuantity(item.product.id, item.quantity + 1, item.materialChoice)
                      }
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="flex flex-col items-end justify-between">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeFromCart(item.product.id, item.materialChoice)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                  <p className="font-bold text-lg">
                    {item.product.price * item.quantity} ₽
                  </p>
                </div>
              </div>
            )})}
          </div>

          <div className="bg-muted p-6 rounded-lg">
            <div className="flex justify-between items-center mb-4">
              <span className="text-xl font-semibold">Итого:</span>
              <span className="text-3xl font-bold text-accent">
                {totalPrice} ₽
              </span>
            </div>
            <Button
              size="lg"
              className="w-full"
              onClick={() => navigate(user ? "/checkout" : "/account")}
            >
              {user ? "Оформить заказ" : "Войти, чтобы оформить заказ"}
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Cart;
