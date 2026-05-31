import { useNavigate } from "react-router-dom";
import { ShoppingCart } from "lucide-react";
import { Card, CardContent, CardFooter } from "./ui/card";
import { Button } from "./ui/button";
import { useCart } from "@/contexts/CartContext";
import { Product } from "@/contexts/ProductsContext";
import { useToast } from "@/hooks/use-toast";

type ProductCardProps = Product;

const ProductCard = (product: ProductCardProps) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toast } = useToast();
  const { id, image, title, price, description, inStock, isGlass, isUnbreakable } = product;

  const tags: string[] = [];
  if (isGlass) tags.push("стеклянная игрушка");
  if (isUnbreakable) tags.push("небьющаяся игрушка");

  const handleAddToCart = () => {
    if (!inStock) return;

    // Если есть два варианта материала, перенаправляем на страницу товара,
    // чтобы покупатель явно выбрал нужный вариант.
    if (isGlass && isUnbreakable) {
      navigate(`/product/${id}`);
      toast({
        title: "Выберите материал игрушки",
        description: "На странице товара можно указать, стеклянная или небьющаяся игрушка вам нужна.",
      });
      return;
    }

    const materialChoice =
      isGlass && !isUnbreakable
        ? "glass"
        : !isGlass && isUnbreakable
        ? "unbreakable"
        : null;

    addToCart(product, 1, materialChoice);
    toast({
      title: "Товар добавлен в корзину",
      description: `${title} — ${price} ₽`,
    });
  };

  return (
    <Card className="group overflow-hidden transition-all hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-square overflow-hidden bg-muted">
        <img
          src={image}
          alt={title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {!inStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <span className="rounded-full bg-background/90 px-3 py-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              Нет в наличии
            </span>
          </div>
        )}
      </div>
      <CardContent className="p-4">
        <h3 className="mb-2 font-serif text-lg font-semibold text-foreground">{title}</h3>
        {tags.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
        {description && (
          <p className="mb-3 text-sm text-muted-foreground line-clamp-2">{description}</p>
        )}
        <div className="flex items-baseline justify-between">
          {inStock ? (
            <p className="text-xl font-semibold text-accent">{price} ₽</p>
          ) : (
            <p className="text-sm font-medium text-muted-foreground">
              Цена появится при поступлении
            </p>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex flex-col gap-2 p-4 pt-0 sm:flex-row">
        <Button
          variant="outline"
          className="w-full sm:w-1/2"
          onClick={() => navigate(`/product/${id}`)}
        >
          Подробнее
        </Button>
        <Button
          className="w-full gap-2 sm:w-1/2"
          disabled={!inStock}
          onClick={handleAddToCart}
        >
          <ShoppingCart className="h-4 w-4" />
          {inStock ? "В корзину" : "Нет в наличии"}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default ProductCard;
