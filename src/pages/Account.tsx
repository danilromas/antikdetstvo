import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";

type StoredOrder = {
  orderNumber: string;
  submittedAt: string;
  totalPrice: number;
  fullName?: string;
  deliveryMethod?: string;
  userEmail: string;
};

const ORDERS_KEY = "antik-orders";

const readOrders = (): StoredOrder[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    return raw ? (JSON.parse(raw) as StoredOrder[]) : [];
  } catch {
    return [];
  }
};

const Account = () => {
  const { user, loading, login, register, logout } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await register(email, password);
      }
      setPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка авторизации");
    } finally {
      setIsSubmitting(false);
    }
  };

  const orders = user
    ? readOrders().filter((order) => order.userEmail === user.email)
    : [];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow py-16 px-4">
        <div className="container mx-auto max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-8 text-foreground">
            Личный кабинет
          </h1>

          {loading ? (
            <p className="text-muted-foreground">Загрузка...</p>
          ) : !user ? (
            <div className="grid gap-8 md:grid-cols-2">
              <div className="bg-card rounded-3xl border border-border/80 p-6 shadow-sm">
                <div className="flex gap-2 mb-4">
                  <Button
                    type="button"
                    variant={mode === "login" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setMode("login")}
                  >
                    Войти
                  </Button>
                  <Button
                    type="button"
                    variant={mode === "register" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setMode("register")}
                  >
                    Зарегистрироваться
                  </Button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      E-mail
                    </label>
                    <Input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="you@example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Пароль
                    </label>
                    <Input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      placeholder="Минимум 4 символа"
                    />
                  </div>
                  {error && (
                    <p className="text-sm text-red-600">{error}</p>
                  )}
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isSubmitting}
                  >
                    {mode === "login" ? "Войти" : "Зарегистрироваться"}
                  </Button>
                  <p className="text-xs text-muted-foreground mt-2">
                    Авторизация хранится только в вашем браузере (localStorage).
                  </p>
                </form>
              </div>

              <div className="bg-muted rounded-3xl border border-dashed border-border/70 p-6 text-sm text-muted-foreground">
                <p className="mb-2">
                  Чтобы оформить заказ, войдите в личный кабинет с вашим
                  e-mail и простым паролем.
                </p>
                <p className="mb-2">
                  После оформления заказы будут сохраняться здесь, в истории,
                  и вы сможете к ним вернуться.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Вы вошли как</p>
                  <p className="text-lg font-semibold">{user.email}</p>
                </div>
                <Button variant="outline" onClick={logout}>
                  Выйти
                </Button>
              </div>

              <section className="bg-card rounded-3xl border border-border/80 p-6 shadow-sm">
                <h2 className="text-2xl font-serif font-semibold mb-4">
                  Мои заказы
                </h2>
                {orders.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    У вас пока нет сохранённых заказов. После оформления они
                    появятся здесь.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {orders
                      .sort(
                        (a, b) =>
                          new Date(b.submittedAt).getTime() -
                          new Date(a.submittedAt).getTime()
                      )
                      .map((order) => (
                        <div
                          key={order.orderNumber}
                          className="rounded-2xl border border-border/70 p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3"
                        >
                          <div>
                            <p className="text-sm text-muted-foreground">
                              Заказ
                            </p>
                            <p className="font-semibold">
                              {order.orderNumber}
                            </p>
                            {order.fullName && (
                              <p className="text-xs text-muted-foreground mt-1">
                                Получатель: {order.fullName}
                              </p>
                            )}
                            {order.deliveryMethod && (
                              <p className="text-xs text-muted-foreground">
                                Способ доставки: {order.deliveryMethod}
                              </p>
                            )}
                          </div>
                          <div className="text-sm text-right">
                            <p className="font-semibold">
                              Сумма:{" "}
                              {new Intl.NumberFormat("ru-RU", {
                                style: "currency",
                                currency: "RUB",
                                maximumFractionDigits: 0,
                              }).format(order.totalPrice)}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(order.submittedAt).toLocaleString(
                                "ru-RU"
                              )}
                            </p>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Account;

