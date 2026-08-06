"use client";

import Link from "next/link";
import { Plus, Check } from "lucide-react";
import { useState } from "react";
import type { Product } from "@/lib/catalog";
import { ProductImage } from "@/components/product-image";
import { Badge } from "@/components/badge";
import { useCartStore } from "@/lib/cart-store";
import { cn, formatARS } from "@/lib/utils";

export function ProductCard({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) {
  const addLine = useCartStore((s) => s.addLine);
  const [added, setAdded] = useState(false);

  const hasOptions = (product.modifierGroupIds?.length ?? 0) > 0;
  const detailHref = `/menu/${product.slug}`;

  function quickAdd() {
    addLine(
      {
        key: product.id,
        productId: product.id,
        slug: product.slug,
        name: product.name,
        image: product.image,
        unitPrice: product.price,
        unitLabel: product.unitLabel,
      },
      1,
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  }

  return (
    <article className="group flex flex-col">
      <Link
        href={detailHref}
        className="relative block aspect-square overflow-hidden rounded-2xl border border-hairline bg-mist/40"
      >
        <ProductImage src={product.image} alt={product.name} priority={priority} />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.tags?.slice(0, 2).map((t) => (
            <Badge key={t} tag={t}>
              {t}
            </Badge>
          ))}
        </div>
        {product.soldOut && (
          <div className="absolute inset-0 grid place-items-center bg-cream/70 backdrop-blur-[1px]">
            <span className="rounded-full bg-ink/80 px-3 py-1 text-sm font-medium text-cream">
              Agotado por hoy
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      </Link>

      <div className="mt-3 flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-lg font-semibold leading-snug text-ink">
            <Link href={detailHref} className="transition-colors hover:text-pine">
              {product.name}
            </Link>
          </h3>
        </div>
        <p className="mt-1 line-clamp-2 text-sm text-body">{product.description}</p>

        <div className="mt-3 flex items-center justify-between gap-3 pt-1">
          <div className="flex items-baseline gap-1">
            <span className="font-display text-lg font-semibold text-ink">
              {formatARS(product.price)}
            </span>
            {product.unitLabel && (
              <span className="text-xs text-body">{product.unitLabel}</span>
            )}
          </div>

          {product.soldOut ? (
            <span className="text-sm text-body">No disponible</span>
          ) : hasOptions ? (
            <Link
              href={detailHref}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-mist px-4 text-sm font-medium text-forest transition-colors hover:bg-basil/25"
            >
              Elegir
            </Link>
          ) : (
            <button
              type="button"
              onClick={quickAdd}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-all active:scale-95",
                added
                  ? "bg-basil/25 text-forest"
                  : "bg-forest text-cream hover:bg-pine",
              )}
            >
              {added ? (
                <>
                  <Check size={15} /> Agregado
                </>
              ) : (
                <>
                  <Plus size={15} /> Agregar
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
