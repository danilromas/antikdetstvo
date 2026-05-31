import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { COLLECTIONS } from "@/components/CatalogFilters";
import { useProducts } from "@/contexts/ProductsContext";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

const CollectionDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { products } = useProducts();

  const collection = COLLECTIONS.find(
    (item) => item.value === id
  );

  const productsInCollection = products.filter(
    (product) => product.category === id
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-grow">
        <section className="py-8 px-4 bg-muted border-b">
          <div className="container mx-auto flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="uppercase text-xs tracking-[0.35em] text-muted-foreground mb-2">
                Каталог / Коллекции
              </p>
              <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground">
                {collection ? collection.label : "Коллекция"}
              </h1>
              {collection && (
                <p className="mt-3 text-base text-muted-foreground max-w-2xl">
                  {collection.description}
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-3">
              <Button
                variant="outline"
                onClick={() => navigate("/catalog")}
                className="rounded-full"
              >
                Вернуться в каталог
              </Button>
            </div>
          </div>
        </section>

        <section className="py-10 px-4">
          <div className="container mx-auto">
            {productsInCollection.length ? (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
                {productsInCollection.map((product) => (
                  <ProductCard key={product.id} {...product} />
                ))}
              </div>
            ) : (
              <div className="py-16 text-center space-y-3">
                <p className="text-lg text-muted-foreground">
                  В этой коллекции пока нет товаров.
                </p>
                <p className="text-sm text-muted-foreground/80">
                  Совсем скоро мы добавим их сюда. А пока вы можете посмотреть другие разделы каталога.
                </p>
                <Button
                  variant="outline"
                  onClick={() => navigate("/catalog")}
                  className="mt-2"
                >
                  Открыть каталог
                </Button>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default CollectionDetail;


