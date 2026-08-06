import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Animación de aparición por CSS puro.
 * Clave: el estado final es SIEMPRE visible (opacity:1). Aunque el JavaScript
 * falle o no corra (p. ej. entrando por http/IP desde el teléfono), el contenido
 * se ve igual. Respeta prefers-reduced-motion (definido en globals.css).
 */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** compatibilidad (no se usa con CSS) */
  y?: number;
}) {
  return (
    <div
      className={cn("reveal-anim", className)}
      style={delay ? { animationDelay: `${delay}s` } : undefined}
    >
      {children}
    </div>
  );
}
