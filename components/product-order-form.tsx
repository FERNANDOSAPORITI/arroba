"use client";

import { useMemo, useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import type { ModifierGroup, Product } from "@/lib/catalog";
import { useCartStore, type CartLineModifier } from "@/lib/cart-store";
import { QuantityStepper } from "@/components/quantity-stepper";
import { cn, formatARS } from "@/lib/utils";

export function ProductOrderForm({
  product,
  groups,
}: {
  product: Product;
  groups: ModifierGroup[];
}) {
  const addLine = useCartStore((s) => s.addLine);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [showErrors, setShowErrors] = useState(false);

  const [singles, setSingles] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const g of groups) {
      if (g.type === "single" && g.required && g.options[0]) init[g.id] = g.options[0].id;
    }
    return init;
  });
  const [multis, setMultis] = useState<Record<string, string[]>>(() => {
    const init: Record<string, string[]> = {};
    for (const g of groups) if (g.type === "multi") init[g.id] = [];
    return init;
  });

  function toggleMulti(g: ModifierGroup, optId: string) {
    setMultis((prev) => {
      const cur = prev[g.id] ?? [];
      if (cur.includes(optId)) return { ...prev, [g.id]: cur.filter((x) => x !== optId) };
      if (g.max && cur.length >= g.max) return prev; // tope alcanzado
      return { ...prev, [g.id]: [...cur, optId] };
    });
  }

  const unitPrice = useMemo(() => {
    let p = product.price;
    for (const g of groups) {
      if (g.type === "single") {
        const o = g.options.find((o) => o.id === singles[g.id]);
        if (o) p += o.priceDelta;
      } else {
        for (const id of multis[g.id] ?? []) {
          const o = g.options.find((o) => o.id === id);
          if (o) p += o.priceDelta;
        }
      }
    }
    return p;
  }, [product.price, groups, singles, multis]);

  const errors = useMemo(() => {
    const e: Record<string, string> = {};
    for (const g of groups) {
      if (g.type === "single" && g.required && !singles[g.id]) {
        e[g.id] = "Elegí una opción.";
      }
      if (g.type === "multi" && g.required) {
        const n = (multis[g.id] ?? []).length;
        const min = g.min ?? 1;
        if (n < min) e[g.id] = `Elegí al menos ${min}.`;
      }
    }
    return e;
  }, [groups, singles, multis]);

  const valid = Object.keys(errors).length === 0;

  function handleAdd() {
    if (!valid) {
      setShowErrors(true);
      return;
    }
    const mods: CartLineModifier[] = [];
    const keyParts: string[] = [product.id];
    for (const g of groups) {
      if (g.type === "single") {
        const o = g.options.find((o) => o.id === singles[g.id]);
        keyParts.push(singles[g.id] ?? "");
        if (o) mods.push({ groupName: g.name, optionNames: [o.name] });
      } else {
        const ids = [...(multis[g.id] ?? [])].sort();
        keyParts.push(ids.join("+"));
        const names = ids
          .map((id) => g.options.find((o) => o.id === id)?.name)
          .filter((n): n is string => Boolean(n));
        if (names.length) mods.push({ groupName: g.name, optionNames: names });
      }
    }

    addLine(
      {
        key: keyParts.join("|"),
        productId: product.id,
        slug: product.slug,
        name: product.name,
        image: product.image,
        unitPrice,
        unitLabel: product.unitLabel,
        modifiers: mods,
      },
      qty,
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  }

  return (
    <div className="flex flex-col gap-7">
      {groups.map((g) => {
        const count = g.type === "multi" ? (multis[g.id] ?? []).length : 0;
        const err = showErrors ? errors[g.id] : undefined;
        return (
          <div key={g.id}>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-display text-lg font-semibold text-ink">
                {g.name}
                {g.required && <span className="ml-1 text-sm text-terracotta">*</span>}
              </h2>
              {g.type === "multi" && (
                <span className="text-xs font-medium text-body">
                  {count}
                  {g.max ? `/${g.max}` : ""}
                </span>
              )}
            </div>
            {g.helper && <p className="mt-1 text-sm text-body">{g.helper}</p>}

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {g.options.map((o) => {
                const selected =
                  g.type === "single"
                    ? singles[g.id] === o.id
                    : (multis[g.id] ?? []).includes(o.id);
                const atMax =
                  g.type === "multi" &&
                  !selected &&
                  g.max !== undefined &&
                  (multis[g.id] ?? []).length >= g.max;
                return (
                  <button
                    key={o.id}
                    type="button"
                    disabled={o.soldOut || atMax}
                    onClick={() =>
                      g.type === "single"
                        ? setSingles((p) => ({ ...p, [g.id]: o.id }))
                        : toggleMulti(g, o.id)
                    }
                    className={cn(
                      "flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left text-sm transition-all",
                      selected
                        ? "border-forest bg-mist text-ink"
                        : "border-hairline bg-surface text-body hover:border-forest/40",
                      (o.soldOut || atMax) && "cursor-not-allowed opacity-40 hover:border-hairline",
                    )}
                  >
                    <span className="flex items-center gap-2 font-medium text-ink">
                      <span
                        className={cn(
                          "grid h-5 w-5 shrink-0 place-items-center border transition-colors",
                          g.type === "single" ? "rounded-full" : "rounded-md",
                          selected ? "border-forest bg-forest text-cream" : "border-hairline",
                        )}
                      >
                        {selected && <Check size={13} />}
                      </span>
                      {o.name}
                    </span>
                    {o.priceDelta > 0 && (
                      <span className="shrink-0 text-xs font-medium text-body">
                        +{formatARS(o.priceDelta)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            {err && <p className="mt-2 text-sm font-medium text-terracotta">{err}</p>}
          </div>
        );
      })}

      <div className="sticky bottom-0 -mx-5 mt-2 flex items-center gap-3 border-t border-hairline bg-cream/90 px-5 py-4 backdrop-blur-md sm:mx-0 sm:rounded-2xl sm:border sm:px-5">
        <QuantityStepper value={qty} onChange={setQty} min={1} max={50} />
        <button
          type="button"
          onClick={handleAdd}
          className={cn(
            "flex h-12 flex-1 items-center justify-center gap-2 rounded-full px-6 text-base font-medium transition-all active:scale-[0.98]",
            added ? "bg-basil/30 text-forest" : "bg-forest text-cream hover:bg-pine",
          )}
        >
          {added ? (
            <>
              <Check size={18} /> ¡Agregado al carrito!
            </>
          ) : (
            <>
              <ShoppingBag size={18} /> Agregar · {formatARS(unitPrice * qty)}
            </>
          )}
        </button>
      </div>
    </div>
  );
}
