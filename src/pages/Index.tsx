import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { useProducts } from "@/contexts/ProductsContext";
import heroImage from "@/assets/hero-ornaments.jpg";
import { TreePine, Sparkles, Hand, Gift, Palette } from "lucide-react";

const Index = () => {
  const { products } = useProducts();
  const featuredProducts = products.slice(0, 4);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      {/* Hero Section */}
      <section className="relative h-[560px] md:h-[600px] flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ 
            backgroundImage: `url(${heroImage})`,
            filter: 'brightness(0.7)',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-primary/35 via-primary/55 to-primary/75" />
        
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-serif font-bold text-white mb-6 drop-shadow-lg">
            Фабрика ёлочных игрушек АНТИК.Детство
          </h1>
          <p className="text-lg md:text-2xl text-white/95 mb-8 font-light max-w-2xl mx-auto">
            Возрождаем волшебство Нового года — игрушка за игрушкой
          </p>
          <Link to="/catalog">
            <Button size="lg" variant="secondary" className="text-lg px-8 py-6 rounded-full shadow-lg hover:shadow-xl">
              Смотреть каталог
            </Button>
          </Link>
        </div>
      </section>

      {/* About Section */}
      <section className="py-16 px-4 bg-gradient-to-b from-background to-muted">
        <div className="container mx-auto max-w-6xl text-center">
          <div className="flex justify-center mb-8">
            <div className="flex items-center space-x-2">
              <TreePine className="h-12 w-12 text-primary" />
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground">
                АНТИК.Детство
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
            <div className="text-center group">
              <div className="mb-4 flex justify-center">
                <Sparkles className="h-12 w-12 text-gold group-hover:scale-110 transition-transform" />
              </div>
              <p className="text-lg">
                <span className="text-2xl font-bold text-gold">А</span>тмосфера
              </p>
              <p className="text-muted-foreground mt-2">волшебства</p>
            </div>
            <div className="text-center group">
              <div className="mb-4 flex justify-center">
                <Hand className="h-12 w-12 text-gold group-hover:scale-110 transition-transform" />
              </div>
              <p className="text-lg">
                <span className="text-2xl font-bold text-gold">Н</span>астоящее
              </p>
              <p className="text-muted-foreground mt-2">ручная работа</p>
            </div>
            <div className="text-center group">
              <div className="mb-4 flex justify-center">
                <Gift className="h-12 w-12 text-gold group-hover:scale-110 transition-transform" />
              </div>
              <p className="text-lg">
                <span className="text-2xl font-bold text-gold">Т</span>радиция
              </p>
              <p className="text-muted-foreground mt-2">передавать добро</p>
            </div>
            <div className="text-center group">
              <div className="mb-4 flex justify-center">
                <Palette className="h-12 w-12 text-gold group-hover:scale-110 transition-transform" />
              </div>
              <p className="text-lg">
                <span className="text-2xl font-bold text-gold">И</span>скусство
              </p>
              <p className="text-muted-foreground mt-2">в каждой детали</p>
            </div>
            <div className="text-center group">
              <div className="mb-4 flex justify-center">
                <TreePine className="h-12 w-12 text-gold group-hover:scale-110 transition-transform" />
              </div>
              <p className="text-lg">
                <span className="text-2xl font-bold text-gold">К</span>оллекция
              </p>
              <p className="text-muted-foreground mt-2">собери всю</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
              Популярные товары
            </h2>
            <p className="text-lg text-muted-foreground">
              Избранные изделия нашей фабрики
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} {...product} />
            ))}
          </div>

          <div className="text-center">
            <Link to="/catalog">
              <Button size="lg" variant="outline" className="px-8">
                Посмотреть весь каталог
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA + Subscription Section */}
      <section className="py-16 px-4 bg-muted relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-gradient-to-br from-primary to-gold"></div>
        </div>
        <div className="container mx-auto max-w-4xl text-center relative z-10 space-y-10">
          <div>
            <h2 className="text-3xl md:text-4xl font-serif font-bold mb-4 text-foreground">
              Порадуй близких
            </h2>
            <p className="text-sm text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
              Подари новогоднее настроение близким, если ты далеко! Мы отправим елочную игрушку
              и добавим новогоднюю открытку с индивидуальным волшебным посланием от тебя.
            </p>
            <Link to="/contacts">
              <Button size="lg" className="px-8 bg-[#228B22] hover:bg-[#1a6b1a] text-white">
                Связаться с нами
              </Button>
            </Link>
          </div>

          {/* Subscription form */}
          <div className="max-w-xl mx-auto bg-card/80 border border-border/60 rounded-3xl p-6 shadow-sm">
            <h3 className="text-2xl font-serif font-semibold mb-2">Подписаться на новости о коллекциях</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Оставьте свою почту, и мы напишем, когда появятся новые игрушки, коллекции или акции.
            </p>
            <form
              className="flex flex-col sm:flex-row gap-3"
              onSubmit={async (e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const email = String(formData.get("email") ?? "").trim();
                if (!email) {
                  alert("Введите e-mail");
                  return;
                }

                try {
                  // Supabase убран: сохраняем подписку локально (самый простой вариант).
                  const saved = localStorage.getItem("antik-newsletter-emails");
                  const list: string[] = saved ? JSON.parse(saved) : [];
                  const normalized = email.toLowerCase();
                  if (!list.includes(normalized)) {
                    list.push(normalized);
                    localStorage.setItem("antik-newsletter-emails", JSON.stringify(list));
                  }

                  alert("Спасибо! Мы сохранили вашу подписку.");
                  e.currentTarget.reset();
                } catch (error) {
                  console.error("Subscription error", error);
                  alert("Произошла ошибка. Попробуйте позже.");
                }
              }}
            >
              <input
                type="email"
                name="email"
                required
                placeholder="Ваш e-mail"
                className="flex-1 rounded-full border border-border bg-background px-4 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
              <Button type="submit" className="shrink-0 rounded-full px-6">
                Подписаться
              </Button>
            </form>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
