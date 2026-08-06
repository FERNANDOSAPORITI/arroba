"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ShoppingBag, Trash2, X } from "lucide-react";
import { useEffect } from "react";
import {
  useCartStore,
  selectSubtotal,
  selectCount,
} from "@/lib/cart-store";
import { useCartHydrated } from "@/lib/use-cart-hydrated";
import { QuantityStepper } from "@/components/quantity-stepper";
import { ProductImage } from "@/components/product-image";
import { Button } from "@/components/button";
import { formatARS } from "@/lib/utils";

export function CartDrawer() {
  const isOpen = useCartStore((s) => s.isOpen);
  const close = useCartStore((s) => s.close);
  const lines = useCartStore((s) => s.lines);
  const setQty = useCartStore((s) => s.setQty);
  const remove = useCartStore((s) => s.remove);
  const clear = useCartStore((s) => s.clear);
  const subtotal = useCartStore(selectSubtotal);
  const count = useCartStore(selectCount);
  const hydrated = useCartHydrated();

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 z-[60] bg-ink/40 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={close}
            aria-hidden
          />
          <motion.aside
            className="fixed right-0 top-0 z-[70] flex h-full w-full max-w-md flex-col bg-cream shadow-2xl"
            role="dialog"
            aria-label="Tu pedido"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center justify-between border-b border-hairline px-5 py-4">
              <h2 className="font-display text-xl font-semibold text-ink">
                Tu pedido{hydrated && count > 0 ? ` · ${count}` : ""}
              </h2>
              <button
                type="button"
                onClick={close}
                aria-label="Cerrar carrito"
                className="grid h-10 w-10 place-items-center rounded-full text-ink transition-colors hover:bg-mist"
              >
                <X size={20} />
              </button>
            </div>

            {!hydrated ? (
              <div className="flex-1" />
            ) : lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
                <div className="grid h-16 w-16 place-items-center rounded-full bg-mist text-forest">
                  <ShoppingBag size={26} />
                </div>
                <div>
                  <p className="font-display text-lg font-semibold text-ink">
                    Tu carrito está vacío
                  </p>
                  <p className="mt-1 text-sm text-body">
                    Sumá unas empanadas y volvé acá para finalizar.
                  </p>
                </div>
                <Button href="/menu" onClick={close} variant="primary">
                  Ver el menú
                </Button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-4">
                  <ul className="flex flex-col gap-4">
                    {lines.map((line) => (
                      <li key={line.key} className="flex gap-3">
                        <Link
                          href={`/menu/${line.slug}`}
                          onClick={close}
                          className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-hairline"
                        >
                          <ProductImage src={line.image} alt={line.name} sizes="64px" />
                        </Link>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="truncate font-medium text-ink">{line.name}</p>
                            <button
                              type="button"
                              onClick={() => remove(line.key)}
                              aria-label={`Quitar ${line.name}`}
                              className="shrink-0 text-body transition-colors hover:text-terracotta"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                          {line.modifiers && line.modifiers.length > 0 && (
                            <p className="mt-0.5 line-clamp-2 text-xs text-body">
                              {line.modifiers
                                .map((m) => `${m.optionNames.join(", ")}`)
                                .join(" · ")}
                            </p>
                          )}
                          <div className="mt-2 flex items-center justify-between gap-2">
                            <QuantityStepper
                              size="sm"
                              value={line.qty}
                              min={0}
                              onChange={(q) => setQty(line.key, q)}
                            />
                            <span className="text-sm font-semibold text-ink">
                              {formatARS(line.unitPrice * line.qty)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={clear}
                    className="mt-4 text-xs font-medium text-body underline-offset-2 hover:underline"
                  >
                    Vaciar carrito
                  </button>
                </div>

                <div className="border-t border-hairline bg-surface px-5 py-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-sm text-body">Subtotal</span>
                    <span className="font-display text-xl font-semibold text-ink">
                      {formatARS(subtotal)}
                    </span>
                  </div>
                  <p className="mb-3 text-xs text-body">
                    El costo de envío se calcula en el siguiente paso.
                  </p>
                  <Button
                    href="/checkout"
                    onClick={close}
                    variant="primary"
                    size="lg"
                    className="w-full"
                  >
                    Ir a finalizar pedido
                  </Button>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
