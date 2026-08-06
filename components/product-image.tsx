"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";

const EXTS = ["jpg", "jpeg", "png", "webp", "avif"];

/** Dado "/productos/pollo.jpg" devuelve esa y las variantes con otras extensiones. */
function candidatesFor(src?: string): string[] {
  if (!src) return [];
  const m = src.match(/^(.*)\.(jpg|jpeg|png|webp|avif)$/i);
  if (!m) return [src];
  const base = m[1];
  const given = m[2].toLowerCase();
  return [given, ...EXTS.filter((e) => e !== given)].map((e) => `${base}.${e}`);
}

/**
 * Imagen de producto. Llena el recuadro (object-cover) → todas las tarjetas
 * quedan del mismo tamaño y sin espacios a los costados. Prueba varias
 * extensiones (.jpg/.jpeg/.png/.webp) automáticamente. Si no hay foto, muestra
 * un mosaico de marca con el "@".
 * Debe usarse dentro de un contenedor `relative` con aspect-ratio.
 */
export function ProductImage({
  src,
  alt,
  sizes = "(max-width: 768px) 100vw, (max-width: 1280px) 33vw, 400px",
  priority = false,
  className,
}: {
  src?: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  const candidates = useMemo(() => candidatesFor(src), [src]);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    setIdx(0);
  }, [src]);

  const current = candidates[idx];

  if (!current) {
    return (
      <div
        aria-label={alt}
        role="img"
        className={cn(
          "absolute inset-0 grid place-items-center overflow-hidden bg-gradient-to-br from-mist via-cream to-mist",
          className,
        )}
      >
        <span
          aria-hidden
          className="arroba-watermark pointer-events-none select-none text-[5.5rem] font-semibold text-forest/15"
        >
          @
        </span>
      </div>
    );
  }

  return (
    <Image
      key={current}
      src={current}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={cn("object-cover", className)}
      onError={() => setIdx((i) => i + 1)}
    />
  );
}
