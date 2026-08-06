import type { Metadata } from "next";
import { MenuCategoryNav } from "@/components/menu-category-nav";
import { ProductCard } from "@/components/product-card";
import { categoriesSorted, getProductsByCategory } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Menú",
  description:
    "Empanadas gourmet artesanales: clásicas, de autor, veggie y dulces. Docenas a elección. Pedí online por WhatsApp.",
};

export default function MenuPage() {
  return (
    <div className="container-x pb-20 pt-10 md:pt-14">
      <header className="mb-2">
        <h1 className="text-4xl font-semibold tracking-tight text-ink md:text-5xl">Menú</h1>
        <p className="mt-3 max-w-xl text-lg text-body">
          Todo hecho a mano, el mismo día. Elegí, armá tu docena y coordinamos por WhatsApp.
        </p>
      </header>

      <MenuCategoryNav categories={categoriesSorted} />

      <div className="mt-10 flex flex-col gap-16">
        {categoriesSorted.map((cat) => {
          const items = getProductsByCategory(cat.id);
          if (items.length === 0) return null;
          return (
            <section key={cat.id} id={`cat-${cat.id}`} className="scroll-mt-36">
              <div className="mb-6 flex items-baseline gap-3">
                <h2 className="text-2xl font-semibold tracking-tight text-ink md:text-3xl">
                  {cat.name}
                </h2>
                <span className="text-sm text-body">{cat.tagline}</span>
              </div>
              <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((p, i) => (
                  <ProductCard key={p.id} product={p} priority={i < 3} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
