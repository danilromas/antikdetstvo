import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ShieldCheck } from "lucide-react";

const deliveryValues = ["pickup", "post", "yandex", "cdek"] as const;
type DeliveryMethod = typeof deliveryValues[number];

const deliveryOptions: { value: DeliveryMethod; label: string; description: string }[] = [
  { value: "pickup", label: "Самовывоз", description: "Москва, Зеленый проспект 24" },
  { value: "post", label: "Почта России", description: "Отправка по всей стране" },
  { value: "yandex", label: "Яндекс Доставка", description: "Отправка в ПВЗ" },
  { value: "cdek", label: "СДЭК", description: "Пункты выдачи" },
];

const checkoutSchema = z
  .object({
    fullName: z
      .string()
      .min(6, "Укажите ФИО полностью")
      .max(80, "ФИО слишком длинное"),
    address: z
      .string()
      .min(3, "Введите адрес или комментарий")
      .max(200, "Адрес слишком длинный"),
    deliveryMethod: z.enum(deliveryValues, {
      required_error: "Выберите способ доставки",
    }),
    phone: z
      .string()
      .min(10, "Укажите номер телефона")
      .max(20, "Слишком длинный номер"),
  })
  .superRefine((data, ctx) => {
    const digits = data.phone.replace(/\D/g, "");
    if (digits.length !== 11 || !["7", "8"].includes(digits[0])) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["phone"],
        message: "Телефон должен содержать 11 цифр и начинаться с +7",
      });
    }

    if (data.deliveryMethod !== "pickup" && data.address.trim().length < 8) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["address"],
        message: "Укажите полный адрес для доставки",
      });
    }
  });

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

type CheckoutSnapshot = {
  orderNumber: string;
  fullName: string;
  deliveryMethod: DeliveryMethod;
  phone: string;
  total: number;
  itemCount: number;
  timestamp: string;
};

type StoredOrder = {
  orderNumber: string;
  submittedAt: string;
  totalPrice: number;
  fullName: string;
  deliveryMethod: DeliveryMethod;
  userEmail: string;
};

const ORDERS_KEY = "antik-orders";

const readStoredOrders = (): StoredOrder[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    return raw ? (JSON.parse(raw) as StoredOrder[]) : [];
  } catch {
    return [];
  }
};

const appendStoredOrder = (order: StoredOrder) => {
  if (typeof window === "undefined") return;
  const current = readStoredOrders();
  const next = [...current, order];
  localStorage.setItem(ORDERS_KEY, JSON.stringify(next));
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 0,
  }).format(value);

const Checkout = () => {
  const { items, totalPrice, totalItems } = useCart();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [lastOrder, setLastOrder] = useState<CheckoutSnapshot | null>(null);
  const [isRedirectingToPayment, setIsRedirectingToPayment] = useState(false);

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: "",
      address: "",
      deliveryMethod: "pickup",
      phone: "+7 ",
    },
  });

  const onSubmit = async (values: CheckoutFormValues) => {
    if (!user) {
      toast({
        title: "Требуется авторизация",
        description: "Войдите в личный кабинет, чтобы оформить заказ.",
        variant: "destructive",
      });
      navigate("/account");
      return;
    }

    const digits = values.phone.replace(/\D/g, "");
    const normalizedPhone = digits.startsWith("8") ? `7${digits.slice(1)}` : digits;
    const orderNumber = `ACM-${Date.now().toString(36).toUpperCase()}`;

    const payload = {
      ...values,
      phone: normalizedPhone,
      totalPrice,
      items,
      orderNumber,
      submittedAt: new Date().toISOString(),
      userEmail: user.email,
    };

    setLastOrder({
      orderNumber,
      fullName: values.fullName,
      deliveryMethod: values.deliveryMethod,
      phone: normalizedPhone,
      total: totalPrice,
      itemCount: totalItems,
      timestamp: new Date().toLocaleString("ru-RU"),
    });

    appendStoredOrder({
      orderNumber,
      submittedAt: new Date().toISOString(),
      totalPrice,
      fullName: values.fullName,
      deliveryMethod: values.deliveryMethod,
      userEmail: user.email,
    });

    try {
      setIsRedirectingToPayment(true);

      const paymentServerUrl = import.meta.env.VITE_PAYMENT_SERVER_URL as string | undefined;
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
      
      // Проверяем, используется ли Supabase или внешний прокси
      let data: any;
      
      if (supabaseUrl && paymentServerUrl?.includes("supabase.co")) {
        // Используем Supabase Edge Function через supabase client
        const { supabase } = await import("@/lib/supabase");
        const { data: funcData, error: funcError } = await supabase.functions.invoke("create-payment", {
          body: payload,
        });
        
        if (funcError) {
          console.error("Supabase function error", funcError);
          throw new Error(funcError.message || "Не удалось создать платеж");
        }
        
        data = funcData;
      } else if (paymentServerUrl) {
        // Используем внешний прокси сервер
        const endpoint = paymentServerUrl.replace(/\/+$/, "") + "/create-payment";

        const response = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        data = await response.json();
        
        if (!response.ok || !data?.confirmationUrl) {
          console.error("Payment server error", response.status, data);
          throw new Error(data?.error || "Не удалось создать платеж");
        }
      } else {
        console.error("VITE_PAYMENT_SERVER_URL is not set");
        throw new Error("Не настроен сервер оплаты");
      }

      if (!data?.confirmationUrl) {
        console.error("Payment server error - no confirmationUrl", data);
        throw new Error(data?.error || "Не удалось создать платеж");
      }

      // Сохраняем paymentId для проверки статуса после возврата
      if (data?.paymentId) {
        sessionStorage.setItem("lastPaymentId", data.paymentId);
        console.log("✅ Payment created! PaymentId for testing:", data.paymentId);
        console.log("💡 Copy this paymentId to test check-payment function in Supabase");
      }

      if (values.deliveryMethod === "pickup") {
        // Для самовывоза: заявку отправили на сервер (и в Telegram), но на оплату не уводим
        toast({
          title: "Заявка на самовывоз отправлена",
          description: `Номер вашего заказа: ${orderNumber}. Мы свяжемся с вами, чтобы договориться о времени самовывоза.`,
        });
      } else {
        toast({
          title: "Переходим к оплате",
          description: `Сейчас откроется защищенная страница оплаты YooKassa. Номер заказа: ${orderNumber}.`,
        });

        window.location.href = data.confirmationUrl;
      }
    } catch (error) {
      console.error("Payment error", error);
      toast({
        title: "Ошибка при создании оплаты",
        description: "Попробуйте ещё раз или свяжитесь с нами любым удобным способом. Также проверьте сервер оплаты.",
        variant: "destructive",
      });
    } finally {
      setIsRedirectingToPayment(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow flex items-center justify-center px-4">
          <div className="text-center max-w-md">
            <h1 className="text-4xl font-serif font-bold mb-4">Корзина пуста</h1>
            <p className="text-muted-foreground mb-6">
              Добавьте игрушки в корзину, чтобы перейти к оформлению.
            </p>
            <Button onClick={() => navigate("/catalog")}>Перейти в каталог</Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow flex items-center justify-center px-4">
          <div className="text-center max-w-md space-y-4">
            <h1 className="text-3xl md:text-4xl font-serif font-bold">
              Чтобы оформить заказ, войдите
            </h1>
            <p className="text-muted-foreground">
              Авторизация нужна, чтобы сохранить ваши заказы в личном кабинете.
            </p>
            <Button onClick={() => navigate("/account")}>
              Перейти в личный кабинет
            </Button>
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
        <div className="container mx-auto max-w-6xl">
          <div className="flex flex-col gap-4 mb-10">
            <p className="uppercase text-xs tracking-[0.35em] text-muted-foreground">
              Шаг 2 — оформление заказа
            </p>
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground">
              Расскажите, куда доставить волшебство
            </h1>
            <p className="text-base text-muted-foreground">
              Заполните контактные данные и выберите удобный способ доставки — после этого мы
              перенаправим вас на защищенную страницу оплаты YooKassa.
            </p>
          </div>

          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="bg-card rounded-3xl border border-border/80 p-8 shadow-sm">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="fullName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>ФИО*</FormLabel>
                        <FormControl>
                          <Input placeholder="Иванов Иван Иванович" {...field} />
                        </FormControl>
                        <FormDescription>Используйте настоящее имя, чтобы менеджер смог подтвердить заказ.</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid gap-6 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Телефон*</FormLabel>
                          <FormControl>
                            <Input type="tel" placeholder="+7 (999) 123-45-67" {...field} />
                          </FormControl>
                          <FormDescription>Мы позвоним для подтверждения и уточнения доставки.</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="deliveryMethod"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Способ доставки*</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger className="bg-background">
                                <SelectValue placeholder="Выберите способ" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="bg-popover">
                              {deliveryOptions.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                  <div>
                                    <p className="font-semibold">{option.label}</p>
                                    <p className="text-xs text-muted-foreground">{option.description}</p>
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormDescription>Полный список ниже на странице — выберите удобный вариант.</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Адрес*</FormLabel>
                        <FormControl>
                          <Textarea
                            rows={4}
                            placeholder="Город, улица, дом"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Для самовывоза укажите «Самовывоз».
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <p className="text-muted-foreground text-sm">
                      * Поля обязательны для заполнения. Мы никогда не передаём данные третьим лицам.
                    </p>
                    <Button
                      type="submit"
                      size="lg"
                      className="w-full md:w-auto"
                      disabled={form.formState.isSubmitting || isRedirectingToPayment}
                    >
                      {(form.formState.isSubmitting || isRedirectingToPayment) && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Перейти к оплате
                    </Button>
                  </div>
                </form>
              </Form>
            </div>

            <aside className="space-y-6">
              <div className="rounded-3xl border border-border/80 bg-muted/30 p-6">
                <h2 className="text-2xl font-serif font-semibold mb-4">Ваш заказ</h2>
                <div className="space-y-4 max-h-[320px] overflow-y-auto pr-1">
                  {items.map((item) => (
                    <div key={item.product.id} className="flex items-start justify-between gap-4 border-b border-border/60 pb-3 last:border-b-0 last:pb-0">
                      <div>
                        <p className="font-medium">{item.product.title}</p>
                        {(() => {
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
                          return materialLabel ? (
                            <p className="text-xs text-muted-foreground">{materialLabel}</p>
                          ) : null;
                        })()}
                        <p className="text-sm text-muted-foreground">
                          {item.quantity} шт. × {formatCurrency(item.product.price)}
                        </p>
                      </div>
                      <span className="font-semibold text-accent">
                        {formatCurrency(item.product.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between border-t border-border/60 pt-4 mt-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Всего товаров: {totalItems}</p>
                    <p className="text-lg font-semibold">Итого:</p>
                  </div>
                  <p className="text-2xl font-serif font-bold text-accent">{formatCurrency(totalPrice)}</p>
                </div>
              </div>

              <div className="rounded-3xl border border-dashed border-border/70 p-5 bg-card/70">
                <div className="flex items-center gap-3 mb-4">
                  <ShieldCheck className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-serif font-semibold">Способы доставки</h3>
                </div>
                <ul className="space-y-3">
                  {deliveryOptions.map((option) => (
                    <li key={option.value} className="rounded-2xl bg-muted/60 p-3">
                      <p className="font-semibold text-foreground">{option.label}</p>
                      <p className="text-sm text-muted-foreground">{option.description}</p>
                    </li>
                  ))}
                </ul>
              </div>

              {lastOrder && (
                <div className="rounded-3xl border border-green-200 bg-green-50 p-5 text-sm">
                  <p className="font-semibold text-green-800 mb-1">Последняя отправленная заявка</p>
                  <p className="text-green-700">Номер заказа: {lastOrder.orderNumber}</p>
                  <p className="text-green-700">ФИО: {lastOrder.fullName}</p>
                  <p className="text-green-700">Телефон: +{lastOrder.phone}</p>
                  <p className="text-green-700">
                    Способ:{" "}
                    {deliveryOptions.find((opt) => opt.value === lastOrder.deliveryMethod)?.label ??
                      lastOrder.deliveryMethod}
                  </p>
                  <p className="text-green-700">Сумма: {formatCurrency(lastOrder.total)}</p>
                  <p className="text-green-700">Товаров: {lastOrder.itemCount}</p>
                  <p className="text-green-700">Время: {lastOrder.timestamp}</p>
                </div>
              )}
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Checkout;

