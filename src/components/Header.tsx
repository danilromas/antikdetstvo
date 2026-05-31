import { Link } from "react-router-dom";
import { Menu, ShoppingCart, User } from "lucide-react";
import { Button } from "./ui/button";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";
import { useCart } from "@/contexts/CartContext";

const Header = () => {
  const { totalItems } = useCart();
  
  const navItems = [
    { name: "Главная", path: "/" },
    { name: "Каталог", path: "/catalog" },
    { name: "О фабрике", path: "/about" },
    { name: "Контакты", path: "/contacts" },
    { name: "Личный кабинет", path: "/account" },
    {/*{ name: "Админ", path: "/admin" }, */}
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <nav className="container mx-auto px-4 py-3 md:py-4">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="group flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-full border border-primary/40 bg-gradient-to-br from-primary/10 to-gold/20 shadow-sm">
              <span className="text-xl font-serif text-primary group-hover:scale-105 transition-transform">
                А
              </span>
            </div>
            <div className="flex flex-col leading-tight">
              <h1 className="text-xl md:text-2xl font-bold text-primary font-serif tracking-tight group-hover:text-primary/80 transition-colors">
                АНТИК.Детство
              </h1>
              <span className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground hidden sm:inline">
                фабрика ёлочных игрушек
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors tracking-wide"
              >
                {item.name}
              </Link>
            ))}
            <Link to="/cart">
              <Button variant="ghost" size="icon" className="relative group">
                <ShoppingCart className="h-7 w-7 text-gold group-hover:scale-110 transition-transform" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 bg-gold text-gold-foreground text-xs rounded-full h-6 w-6 flex items-center justify-center font-semibold animate-pulse">
                    {totalItems}
                  </span>
                )}
              </Button>
            </Link>
          </div>

          {/* Mobile Navigation */}
          <Sheet>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <nav className="flex flex-col space-y-4 mt-8">
                {navItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className="text-lg font-medium text-foreground hover:text-primary transition-colors"
                  >
                    {item.name}
                  </Link>
                ))}
                <Link to="/cart" className="text-lg font-medium text-foreground hover:text-primary transition-colors flex items-center gap-2">
                  Корзина
                  {totalItems > 0 && (
                    <span className="bg-accent text-accent-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {totalItems}
                    </span>
                  )}
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
};

export default Header;
