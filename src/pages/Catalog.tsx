import { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import CatalogFilters, { FilterState, COLLECTIONS } from "@/components/CatalogFilters";
import { useProducts } from "@/contexts/ProductsContext";
import { Button } from "@/components/ui/button";
import heroImage from "@/assets/hero-ornaments.jpg";
import workshopImage from "@/assets/workshop.jpg";
import product1 from "@/assets/product-1.jpg";
import product2 from "@/assets/product-2.jpg";
import product3 from "@/assets/product-3.jpg";
import product4 from "@/assets/product-4.jpg";

const Catalog = () => {
  const navigate = useNavigate();
  const { products } = useProducts();
  const [filters, setFilters] = useState<FilterState>({
    category: "all",
    isGlass: false,
    isUnbreakable: false,
    searchQuery: "",
    sortBy: "default",
  });
  const filteredProducts = useMemo(() => {
    let filtered = [...products];

    // Фильтр по коллекции
    if (filters.category !== "all") {
      filtered = filtered.filter((p) => p.category === filters.category);
    }

    // Фильтр по типу (стеклянные / небьющиеся)
    if (filters.isGlass) {
      filtered = filtered.filter((p) => p.isGlass);
    }
    if (filters.isUnbreakable) {
      filtered = filtered.filter((p) => p.isUnbreakable);
    }

    // Поиск
    if (filters.searchQuery) {
      filtered = filtered.filter((p) =>
        p.title.toLowerCase().includes(filters.searchQuery.toLowerCase())
      );
    }

    // Сортировка
    if (filters.sortBy === "price-asc") {
      filtered.sort((a, b) => a.price - b.price);
    } else if (filters.sortBy === "price-desc") {
      filtered.sort((a, b) => b.price - a.price);
    } else if (filters.sortBy === "name") {
      filtered.sort((a, b) => a.title.localeCompare(b.title));
    }

    return filtered;
  }, [products, filters]);

  const handleCollectionSelect = (value: string, options?: { toggleExpand?: boolean }) => {
    setFilters((prev) => ({
      ...prev,
      category: value,
    }));

    if (options?.toggleExpand) {
      setExpandedCollection((prev) => (prev === value ? null : value));
    }
  };

  const activeCollection = filters.category;
  const collectionImages = [heroImage, product1, product2, product3, product4, workshopImage];

  const getCollectionImage = (index: number) =>
    collectionImages[index % collectionImages.length];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-grow">
        <section className="py-12 px-4 bg-gradient-to-b from-background to-muted/80">
          <div className="container mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-serif font-bold mb-4 text-foreground">
              Каталог игрушек
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Все изделия изготовлены вручную нашими мастерами
            </p>
          </div>
        </section>

        <section className="py-16 px-4">
          <div className="container mx-auto">
            <div className="mb-12">
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="uppercase text-xs tracking-[0.35em] text-muted-foreground mb-2">
                    Каталог / Коллекции
                  </p>
                  <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground">
                    Найдите коллекцию по настроению
                  </h2>
                  <p className="text-base text-muted-foreground mt-3 max-w-2xl">
                    Компактные иконки как приложения — тапните по коллекции, чтобы фильтровать товары.
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={() => {
                    handleCollectionSelect("all");
                  }}
                  className="w-full md:w-auto"
                >
                  Показать все коллекции
                </Button>
              </div>

              <div className="mt-8 grid gap-8">
                {COLLECTIONS.filter((collection) => collection.value !== "all").map((collection, index) => {
                  const isActive = activeCollection === collection.value;
                  const productsInCollection = products.filter(
                    (product) => product.category === collection.value
                  );
                  return (
                    <article
                      key={collection.value}
                      className={`group flex flex-col gap-6 rounded-[32px] border bg-card/95 p-4 shadow-sm transition duration-300 md:flex-row md:items-center ${
                        isActive
                          ? "border-primary/40 shadow-lg"
                          : "border-border/60 hover:-translate-y-1 hover:shadow-md"
                      }`}
                    >
                      <div className="md:w-1/2">
                        <button
                          type="button"
                          onClick={() => handleCollectionSelect(collection.value)}
                          aria-pressed={isActive}
                          className="h-full w-full rounded-[28px] text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30"
                        >
                          <div className="aspect-[4/3] overflow-hidden rounded-[28px] border border-border/60 shadow-inner">
                            <img
                              src={getCollectionImage(index)}
                              alt={collection.label}
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                              loading="lazy"
                            />
                          </div>
                        </button>
                      </div>
                      <div className="flex flex-col justify-between gap-4 md:w-1/2">
                        <div>
                          <p className="text-sm uppercase tracking-[0.35em] text-muted-foreground">
                            Коллекция
                          </p>
                          <h3 className="mt-2 text-2xl font-serif font-bold text-foreground">
                            {collection.label}
                          </h3>
                          <p className="mt-4 text-base text-muted-foreground leading-relaxed">
                            {collection.description}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-3 items-center">
                          <Button asChild className="rounded-full px-6">
                            <Link to={`/collections/${collection.value}`}>
                              Смотреть коллекцию
                            </Link>
                          </Button>
                          {isActive && (
                            <span className="text-sm font-semibold text-primary">
                              Вы выбрали эту коллекцию
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              <div className="lg:col-span-1">
                <CatalogFilters filters={filters} onFilterChange={setFilters} />
              </div>
              <div className="lg:col-span-3">
                {filteredProducts.length === 0 ? (
                  <div className="text-center py-16">
                    <p className="text-lg text-muted-foreground">
                      Товары не найдены. Попробуйте изменить фильтры.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredProducts.map((product) => (
                      <ProductCard key={product.id} {...product} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Catalog;
