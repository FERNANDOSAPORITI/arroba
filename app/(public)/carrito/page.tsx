"use client";

import Link from "next/link";
import { ArrowRight, ShoppingBag, Trash2 } from "lucide-react";
import { useCartStore, selectSubtotal, selectCount } from "@/lib/cart-store";
import { useCartHydrated } from "@/lib/use-cart-hydrated";
import { QuantityStepper } from "@/components/quantity-stepper";
import { ProductImage } from "@/components/product-image";
import { Button } from "@/components/button";
import { formatARS } from "@/lib/utils";

export default function CartPage() {
  const lines = useCartStore((s) => s.lines);
  const setQty = useCartStore((s) => s.setQty);
  const remove = useCartStore((s) => s.remove);
  const subtotal = useCartStore(selectSubtotal);
  const count = useCartStore(selectCount);
  const hydrated = useCartHydrated();

  if (!hydrated) {
    return <div className="container-x min-h-[50vh] py-16" />;
  }

  if (lines.length === 0) {
    return (
      <div className="container-x flex min-h-[50vh] flex-col items-center justify-center gap-5 py-16 text-center">
        <div className="grid h-20 w-20 place-items-center rounded-full bg-mist text-forest">
          <ShoppingBag size={32} />
        </div>
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">
            Tu carrito está vacío
          </h1>
          <p className="mt-2 text-body">Todavía no agregaste nada. ¡Vamos al menú!</p>
        </div>
        <Button href="/menu" size="lg">
          Ver el menú <ArrowRight size={18} />
        </Button>
      </div>
    );
  }

  return (
    <div className="container-x py-10 md:py-14">
      <h1 className="text-3xl font-semibold tracking-tight text-ink md:text-4xl">
        Tu pedido
      </h1>
      <p className="mt-2 text-body">
        {count} {count === 1 ? "ítem" : "ítems"} en el carrito.
      </p>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px]">
        {/* Líneas */}
        <ul className="flex flex-col divide-y divide-hairline">
          {lines.map((line) => (
            <li key={line.key} className="flex gap-4 py-5 first:pt-0">
              <Link
                href={`/menu/${line.slug}`}
                className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-hairline"
              >
                <ProductImage src={line.image} alt={line.name} sizes="96px" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/menu/${line.slug}`}
                      className="font-medium text-ink hover:text-pine"
                    >
                      {line.name}
                    </Link>
                    {line.modifiers && line.modifiers.length > 0 && (
                      <ul className="mt-1 text-sm text-body">
                        {line.modifiers.map((m) => (
                          <li key={m.groupName}>
                            <span className="text-ink/70">{m.groupName}:</span>{" "}
                            {m.optionNames.join(", ")}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(line.key)}
                    aria-label={`Quitar ${line.name}`}
                    className="shrink-0 text-body transition-colors hover:text-terracotta"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                  <QuantityStepper
                    value={line.qty}
                    min={0}
                    onChange={(q) => setQty(line.key, q)}
                  />
                  <span className="font-display text-lg font-semibold text-ink">
                    {formatARS(line.unitPrice * line.qty)}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>

        {/* Resumen */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-hairline bg-surface p-6">
            <h2 className="font-display text-xl font-semibold text-ink">Resumen</h2>
            <div className="mt-4 flex items-center justify-between text-body">
              <span>Subtotal</span>
              <span className="font-medium text-ink">{formatARS(subtotal)}</span>
            </div>
            <p className="mt-1 text-sm text-body">
              El envío se calcula en el siguiente paso.
            </p>
            <Button href="/checkout" size="lg" className="mt-6 w-full">
              Finalizar pedido <ArrowRight size={18} />
            </Button>
            <Link
              href="/menu"
              className="mt-3 block text-center text-sm font-medium text-forest hover:text-pine"
            >
              Seguir agregando
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
