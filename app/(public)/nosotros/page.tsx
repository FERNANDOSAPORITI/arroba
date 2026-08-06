import type { Metadata } from "next";
import { Leaf, Heart, Flame, Sprout } from "lucide-react";
import { Button } from "@/components/button";
import { Reveal } from "@/components/reveal";
import { ProductImage } from "@/components/product-image";

export const metadata: Metadata = {
  title: "Nosotros",
  description:
    "La historia de Arroba: empanadas gourmet artesanales, hechas a mano con masa propia y rellenos de autor.",
};

const valores = [
  { icon: <Sprout size={22} />, title: "Artesanal de verdad", text: "Amasamos y armamos cada empanada a mano, el mismo día. Nada congelado." },
  { icon: <Leaf size={22} />, title: "Ingredientes nobles", text: "Productos frescos y de estación, de proveedores que conocemos por nombre." },
  { icon: <Flame size={22} />, title: "Cocina lenta", text: "Rellenos braseados a fuego lento para que cada bocado tenga sabor real." },
  { icon: <Heart size={22} />, title: "Hecho con cariño", text: "Un emprendimiento de familia. Cocinamos como para los nuestros." },
];

export default function NosotrosPage() {
  return (
    <div className="pb-8">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--color-mist),var(--color-cream)_65%)]" />
        <div className="container-x relative py-16 text-center md:py-24">
          <Reveal>
            <span className="arroba-watermark text-5xl font-semibold text-basil">@</span>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-ink md:text-5xl">
              Nuestra historia
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-body">
              Arroba nació en una cocina chica con una idea grande: que una empanada
              pueda ser tan rica y cuidada como cualquier plato de restaurante. Sin
              atajos, sin conservantes, con tiempo y con manos.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Historia */}
      <section className="container-x py-12 md:py-20">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <Reveal>
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-hairline">
              <ProductImage src={undefined} alt="Liceth en la cocina de Arroba" />
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="text-3xl font-semibold tracking-tight text-ink">
              De un antojo a un emprendimiento
            </h2>
            <div className="mt-5 flex flex-col gap-4 text-lg leading-relaxed text-body">
              <p>
                Empezamos cocinando para amigos y familia. Las empanadas no paraban de
                pedirse, los gustos se volvían más audaces y la masa, cada vez mejor.
              </p>
              <p>
                Hoy Arroba es eso mismo, pero para vos: recetas de autor, masa propia y
                el mismo cuidado de siempre. Pedís online, coordinamos por WhatsApp y
                cocinamos al momento.
              </p>
            </div>
            <div className="mt-8">
              <Button href="/menu" size="lg">
                Ver el menú
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Valores */}
      <section className="bg-surface py-16 md:py-24">
        <div className="container-x">
          <Reveal className="mb-12 text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-ink md:text-4xl">
              Lo que nos importa
            </h2>
          </Reveal>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {valores.map((v, i) => (
              <Reveal key={v.title} delay={i * 0.06}>
                <div className="flex h-full flex-col rounded-2xl border border-hairline bg-cream p-6">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-mist text-forest">
                    {v.icon}
                  </span>
                  <h3 className="mt-4 font-display text-lg font-semibold text-ink">{v.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-body">{v.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
