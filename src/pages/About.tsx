import Header from "@/components/Header";
import Footer from "@/components/Footer";
import workshopImage from "@/assets/workshop.jpg";

const About = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-grow">
        <section className="py-12 px-4 bg-muted">
          <div className="container mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-serif font-bold mb-4 text-foreground">
              О фабрике
            </h1>
            <p className="text-lg text-muted-foreground">
              История и традиции АНТИК.Детство
            </p>
          </div>
        </section>

        <section className="py-16 px-4">
          <div className="container mx-auto max-w-5xl">
            <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
              <div>
                <img
                  src={workshopImage}
                  alt="Мастерская АНТИК.Детство"
                  className="rounded-lg shadow-lg w-full"
                />
              </div>
              <div>
                <h2 className="text-3xl font-serif font-bold mb-6 text-foreground">
                  О фабрике
                </h2>
                <p className="text-lg leading-relaxed text-muted-foreground mb-4">
                  «Антик. Детство» — маленькая Фабрика ёлочных игрушек, где рождаются игрушки, способные хранить тепло детства и новогоднюю сказку.
                </p>
                <p className="text-lg leading-relaxed text-muted-foreground mb-4">
                  На фабрике рождаются две коллекции игрушек. Первая — стеклянные, лёгкие, прозрачные, как иней на окне. Каждая выдувается вручную и расписана так внимательно, будто мастер оставляет в ней частичку своей души. Вторая — небьющиеся игрушки, созданные специально для домов, в которых живут котята, маленькие исследователи и дети, впервые открывающие для себя блеск Нового года. Они такие же красивые и изящные, как стеклянные, но безопасные, лёгкие и удивительно долговечные.
                </p>
                <p className="text-lg leading-relaxed text-muted-foreground">
                  Каждая игрушка — это маленькая история и часть большой коллекции, которую можно собирать год за годом. На этой фабрике верят: настоящая магия праздника скрыта в деталях — в блеске ручной росписи, в мягком шорохе упаковочной бумаги и в той радости, которой наполняется дом, когда игрушка занимает своё место на веточке ели.
                </p>
              </div>
            </div>

          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default About;
