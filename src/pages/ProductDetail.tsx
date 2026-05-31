import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useProducts } from "@/contexts/ProductsContext";
import { useCart } from "@/contexts/CartContext";
import { Minus, Plus, Bell } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const API_BASE = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getProductById } = useProducts();
  const { addToCart } = useCart();
  const { toast } = useToast();
  const product = id ? getProductById(id) : undefined;

  const [quantity, setQuantity] = useState(1);
  const [materialChoice, setMaterialChoice] = useState<"glass" | "unbreakable" | null>(() => {
    if (product?.isGlass && !product.isUnbreakable) return "glass";
    if (product?.isUnbreakable && !product.isGlass) return "unbreakable";
    return null;
  });
  const [notificationEmail, setNotificationEmail] = useState("");
  const [isSubscribing, setIsSubscribing] = useState(false);

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-3xl font-serif font-bold mb-4">Товар не найден</h1>
            <Button onClick={() => navigate("/catalog")}>Вернуться в каталог</Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const tags: string[] = [];
  if (product.isGlass) tags.push("стеклянная игрушка");
  if (product.isUnbreakable) tags.push("небьющаяся игрушка");

  const handleAddToCart = () => {
    if (product.isGlass && product.isUnbreakable && !materialChoice) {
      toast({
        title: "Выберите материал",
        description: "Укажите, стеклянная или небьющаяся игрушка нужна именно вам.",
        variant: "destructive",
      });
      return;
    }

    const effectiveMaterial: "glass" | "unbreakable" | null =
      materialChoice ??
      (product.isGlass && !product.isUnbreakable
        ? "glass"
        : product.isUnbreakable && !product.isGlass
        ? "unbreakable"
        : null);

    addToCart(product, quantity, effectiveMaterial);
    toast({
      title: "Добавлено в корзину",
      description: `${product.title} (${quantity} шт.)`,
    });
  };

  const handleSubscribeToNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notificationEmail || !notificationEmail.includes("@")) {
      toast({
        title: "Ошибка",
        description: "Введите корректный email адрес",
        variant: "destructive",
      });
      return;
    }

    setIsSubscribing(true);
    try {
      if (!API_BASE) {
        throw new Error("Не настроен сервер API (VITE_API_URL)");
      }

      const response = await fetch(`${API_BASE}/api/product-watch/subscribe`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId: product.id,
          productTitle: product.title,
          email: notificationEmail.trim().toLowerCase(),
        }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.error || "Не удалось подписаться");
      }

      toast({
        title: "Успешно!",
        description:
          "Подписка оформлена. Когда товар появится в наличии, вы получите письмо.",
      });
      setNotificationEmail("");
    } catch (error) {
      console.error("Subscription error", error);
      toast({
        title: "Ошибка",
        description: "Не удалось подписаться. Попробуйте позже.",
        variant: "destructive",
      });
    } finally {
      setIsSubscribing(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow py-16 px-4">
        <div className="container mx-auto">
          <Button
            variant="ghost"
            onClick={() => navigate("/catalog")}
            className="mb-8"
          >
            ← Назад в каталог
          </Button>

          <div className="grid md:grid-cols-2 gap-12">
            <div className="aspect-square overflow-hidden rounded-lg bg-muted">
              <img
                src={product.image}
                alt={product.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex flex-col">
              <h1 className="mb-2 text-4xl font-serif font-bold">{product.title}</h1>
              {tags.length > 0 && (
                <div className="mb-4 flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-muted px-3 py-1 text-xs font-medium uppercase tracking-wide text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              {product.isGlass && product.isUnbreakable && (
                <div className="mb-6 space-y-2">
                  <p className="text-sm font-medium">Материал игрушки</p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant={materialChoice === "glass" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setMaterialChoice("glass")}
                    >
                      Стеклянная
                    </Button>
                    <Button
                      type="button"
                      variant={materialChoice === "unbreakable" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setMaterialChoice("unbreakable")}
                    >
                      Небьющаяся
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Выберите, в каком материале заказать этот дизайн игрушки.
                  </p>
                </div>
              )}
              {product.inStock && (
                <p className="text-3xl font-semibold text-accent mb-6">
                  {product.price} ₽
                </p>
              )}

              <p className="text-muted-foreground mb-6">{product.description}</p>

              {product.fullDescription && (
                <div className="mb-8">
                  <h2 className="text-xl font-serif font-semibold mb-3">Описание</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    {product.fullDescription}
                  </p>
                </div>
              )}

              <div className="flex items-center gap-4 mb-6">
                <span className="font-medium">Количество:</span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-12 text-center font-semibold">{quantity}</span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {product.inStock ? (
                <Button
                  size="lg"
                  onClick={handleAddToCart}
                  className="w-full md:w-auto"
                >
                  Добавить в корзину
                </Button>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 bg-muted rounded-lg border border-border">
                    <p className="text-sm text-muted-foreground mb-3">
                      Товар временно отсутствует в наличии. Оставьте email — когда игрушка вернётся, мы напишем вам.
                    </p>
                    <form
                      onSubmit={handleSubscribeToNotification}
                      className="flex flex-col gap-2"
                    >
                      <div className="flex flex-col sm:flex-row gap-2">
                        <Input
                          type="email"
                          placeholder="Ваш email (обязательно)"
                          value={notificationEmail}
                          onChange={(e) => setNotificationEmail(e.target.value)}
                          required
                          disabled={isSubscribing}
                          className="flex-1"
                        />
                        <Button
                          type="submit"
                          disabled={isSubscribing}
                          className="shrink-0"
                        >
                          <Bell className="h-4 w-4 mr-2" />
                          {isSubscribing ? "Подписка..." : "Уведомить о поступлении"}
                        </Button>
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        Мы используем эти данные только для единичного уведомления о поступлении именно этой игрушки.
                      </p>
                    </form>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ProductDetail;
