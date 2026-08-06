import Link from "next/link";
import { ArrowRight, Leaf, Clock, MapPin } from "lucide-react";
import { WhatsappIcon } from "@/components/brand-icons";
import { Button } from "@/components/button";
import { Reveal } from "@/components/reveal";
import { ProductCard } from "@/components/product-card";
import { ProductImage } from "@/components/product-image";
import { categoriesSorted, getFeaturedProducts } from "@/lib/catalog";
import { site, whatsappGreetingUrl } from "@/lib/site";

export default function HomePage() {
  const featured = getFeaturedProducts().slice(0, 6);
  const cats = categoriesSorted.filter((c) => c.slug !== "bebidas");

  return (
    <>
      {/* ---------------- HERO ---------------- */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--color-mist),var(--color-cream)_60%)]" />
        <span
          aria-hidden
          className="arroba-watermark pointer-events-none absolute -right-10 -top-16 select-none text-[20rem] font-semibold leading-none text-forest/[0.06] md:text-[28rem]"
        >
          @
        </span>

        <div className="container-x relative flex flex-col items-center pt-20 pb-16 text-center md:pt-28 md:pb-24">
          <span className="inline-flex items-center gap-2 rounded-full border border-hairline bg-surface/70 px-4 py-1.5 text-sm font-medium text-forest backdrop-blur">
            <Leaf size={15} /> Empanadas caseras · Bariloche
          </span>

          <h1 className="mt-6 max-w-4xl text-[clamp(2.75rem,6vw,5rem)] font-semibold leading-[1.02] tracking-tight text-ink">
            Date ese gustito
            <br className="hidden sm:block" /> patagónico.
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-body">
            Empanadas caseras, hechas a mano en la Patagonia. Sabores especiales y
            clásicos. Armá tu pedido y coordinámoslo por WhatsApp en segundos.
          </p>

          <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row">
            <Button href="/menu" size="lg" className="w-full sm:w-auto">
              Ver el menú
              <ArrowRight size={18} />
            </Button>
            <Button href="#como-pedir" variant="secondary" size="lg" className="w-full sm:w-auto">
              Cómo pedir
            </Button>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-body">
            <span className="inline-flex items-center gap-2">
              <Leaf size={16} className="text-basil" /> Hechas a mano
            </span>
            <span className="inline-flex items-center gap-2">
              <Clock size={16} className="text-basil" /> {site.fulfillment.pickup.etaText}
            </span>
            <span className="inline-flex items-center gap-2">
              <MapPin size={16} className="text-basil" /> Retiro y delivery
            </span>
          </div>
        </div>
      </section>

      {/* ---------------- CATEGORÍAS ---------------- */}
      <section className="container-x py-16 md:py-24">
        <Reveal className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight text-ink md:text-4xl">
              Elegí por antojo
            </h2>
            <p className="mt-2 text-body">Especiales, clásicas y combos para todos los gustos.</p>
          </div>
          <Link
            href="/menu"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:text-pine"
          >
            Ver todo el menú <ArrowRight size={16} />
          </Link>
        </Reveal>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {cats.map((c, i) => (
            <Reveal key={c.id} delay={i * 0.05}>
              <Link
                href={`/menu#cat-${c.id}`}
                className="group block overflow-hidden rounded-2xl border border-hairline bg-surface transition-shadow hover:shadow-md"
              >
                <div className="relative aspect-square">
                  <ProductImage src={undefined} alt={c.name} />
                </div>
                <div className="p-4">
                  <h3 className="font-display text-lg font-semibold text-ink">{c.name}</h3>
                  <p className="mt-0.5 text-sm text-body">{c.tagline}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------------- DESTACADOS ---------------- */}
      <section className="bg-surface py-16 md:py-24">
        <div className="container-x">
          <Reveal className="mb-10">
            <h2 className="text-3xl font-semibold tracking-tight text-ink md:text-4xl">
              Las más pedidas
            </h2>
            <p className="mt-2 text-body">
              Las que vuelan todos los días. Spoiler: con razón.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p, i) => (
              <Reveal key={p.id} delay={(i % 3) * 0.05}>
                <ProductCard product={p} priority={i < 3} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- HISTORIA ---------------- */}
      <section className="container-x py-16 md:py-28">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <Reveal>
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-hairline">
              <ProductImage src={undefined} alt="La cocina de Arroba" />
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="text-3xl font-semibold tracking-tight text-ink md:text-4xl">
              Hechas a mano, sin atajos.
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-body">
              Arroba nació de una idea simple: que una empanada pueda ser tan rica
              como cualquier plato de autor. Amasamos nuestra propia masa, cocinamos
              los rellenos a fuego lento y armamos cada empanada a mano, el mismo día.
            </p>
            <ul className="mt-7 flex flex-col gap-3 text-body">
              {[
                "Masa propia, sin conservantes.",
                "Rellenos braseados a fuego lento.",
                "Ingredientes frescos, de proveedores que conocemos.",
              ].map((t) => (
                <li key={t} className="flex items-start gap-3">
                  <Leaf size={18} className="mt-0.5 shrink-0 text-basil" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <Button href="/nosotros" variant="secondary">
                Conocé nuestra historia
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------- CÓMO PEDIR ---------------- */}
      <section id="como-pedir" className="scroll-mt-20 bg-mist/50 py-16 md:py-24">
        <div className="container-x">
          <Reveal className="mb-12 text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-ink md:text-4xl">
              Del horno a tu mesa
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-body">
              Pedir es así de simple. Sin apps, sin vueltas.
            </p>
          </Reveal>

          <div className="grid gap-6 md:grid-cols-4">
            {[
              { n: "01", t: "Elegís", d: "Armá tu pedido desde el menú, con la masa y los gustos que quieras." },
              { n: "02", t: "Confirmás", d: "Elegís retiro o delivery y enviás el pedido por WhatsApp." },
              { n: "03", t: "Cocinamos", d: "Preparamos todo al momento para que llegue recién hecho." },
              { n: "04", t: "Disfrutás", d: "Pasás a retirar o te lo llevamos a casa. A comer." },
            ].map((s, i) => (
              <Reveal key={s.n} delay={i * 0.06}>
                <div className="flex h-full flex-col rounded-2xl border border-hairline bg-surface p-6">
                  <span className="arroba-watermark text-2xl font-semibold text-basil">
                    {s.n}
                  </span>
                  <h3 className="mt-3 font-display text-xl font-semibold text-ink">{s.t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-body">{s.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- CTA FINAL ---------------- */}
      <section className="container-x py-16 md:py-24">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-forest px-8 py-16 text-center text-cream md:py-20">
            <span
              aria-hidden
              className="arroba-watermark pointer-events-none absolute -bottom-16 -right-8 select-none text-[16rem] font-semibold leading-none text-cream/[0.06]"
            >
              @
            </span>
            <h2 className="relative text-3xl font-semibold tracking-tight text-cream md:text-4xl">
              ¿Se te antojaron?
            </h2>
            <p className="relative mx-auto mt-3 max-w-md text-cream/80">
              Tu próxima docena está a unos pocos toques. Te esperamos.
            </p>
            <div className="relative mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button href="/menu" size="lg" className="w-full bg-cream text-forest hover:bg-cream/90 sm:w-auto">
                Hacé tu pedido
                <ArrowRight size={18} />
              </Button>
              <a
                href={whatsappGreetingUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-cream/30 px-7 text-base font-medium text-cream transition-colors hover:bg-cream/10 sm:w-auto"
              >
                <WhatsappIcon size={18} /> Escribinos
              </a>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
