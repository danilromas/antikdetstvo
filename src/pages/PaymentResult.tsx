import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";

const PaymentResult = () => {
  const navigate = useNavigate();
  const { clearCart } = useCart();
  const [isCartCleared, setIsCartCleared] = useState(false);
  const [searchParams] = useSearchParams();
  const [_paymentChecked, setPaymentChecked] = useState(false);

  useEffect(() => {
    clearCart();
    setIsCartCleared(true);
  }, [clearCart]);

  // Проверяем статус платежа при загрузке страницы
  useEffect(() => {
    const checkPayment = async () => {
      // Получаем payment_id из URL параметров или из sessionStorage
      const paymentIdFromUrl = searchParams.get("payment_id") || searchParams.get("paymentId");
      const paymentIdFromStorage = sessionStorage.getItem("lastPaymentId");
      const paymentId = paymentIdFromUrl || paymentIdFromStorage;
      
      if (!paymentId) {
        console.log("No payment_id found, skipping check");
        setPaymentChecked(true);
        return;
      }

      // Удаляем paymentId из storage после использования
      if (paymentIdFromStorage) {
        sessionStorage.removeItem("lastPaymentId");
      }

      try {
        // Supabase убран. Подтверждение оплаты приходит через webhook на сервер оплаты.
        // Здесь просто логируем paymentId (если нужно — можно сделать эндпоинт на своём прокси).
        console.log("PaymentId (client-side):", paymentId);
      } catch (error) {
        console.error("Failed to check payment:", error);
      } finally {
        setPaymentChecked(true);
      }
    };

    checkPayment();
  }, [searchParams]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow flex items-center justify-center px-4 py-16">
        <div className="container mx-auto max-w-2xl">
          <div className="flex flex-col gap-4 mb-10 text-center">
            <p className="uppercase text-xs tracking-[0.35em] text-muted-foreground">
              Шаг 3 — подтверждение оплаты
            </p>
            <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground">
              Завершаем волшебный заказ
            </h1>
          </div>
          <div className="rounded-3xl border border-border/80 bg-card p-8 shadow-sm space-y-6 text-center">
            <p className="text-xl font-serif font-semibold">Спасибо за оплату!</p>
            <p className="text-muted-foreground text-base leading-relaxed">
              После подтверждения платежа YooKassa уведомит нас автоматически. Мы свяжемся с вами в
              Telegram или по телефону, чтобы подтвердить детали доставки. Если деньги списались, но
              вы не получили подтверждение в течение 30 минут, пожалуйста, напишите нам в{" "}
              <a href="https://t.me/antik_magic_childhood" className="text-primary underline">
                Telegram
              </a>{" "}
              или позвоните — всё проверим вручную.
            </p>
            <p className="text-sm text-muted-foreground">
              {isCartCleared ? "Корзина очищена — можно продолжать выбирать подарки." : "Очищаем корзину…"}
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Button onClick={() => navigate("/catalog")} variant="outline">
                Вернуться в каталог
              </Button>
              <Button onClick={() => navigate("/")}>На главную</Button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PaymentResult;


