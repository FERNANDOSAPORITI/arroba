import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Isologo de Arroba: el logo real (public/logo.jpg) en un badge redondeado,
 * con el wordmark al lado (opcional).
 */
export function BrandMark({
  withText = true,
  className,
  badgeClassName,
  textClassName,
}: {
  withText?: boolean;
  className?: string;
  badgeClassName?: string;
  textClassName?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "relative grid h-9 w-9 shrink-0 overflow-hidden rounded-xl",
          badgeClassName,
        )}
      >
        <Image
          src="/logo.jpg"
          alt="Arroba — Empanadas caseras"
          fill
          sizes="96px"
          className="object-cover"
          priority
        />
      </span>
      {withText && (
        <span
          className={cn(
            "whitespace-nowrap font-display text-xl font-semibold tracking-tight text-ink",
            textClassName,
          )}
        >
          Arroba Empanadas
        </span>
      )}
    </span>
  );
}
