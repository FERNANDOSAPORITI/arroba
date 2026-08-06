"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  size = "md",
  className,
}: {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  size?: "sm" | "md";
  className?: string;
}) {
  const dec = () => onChange(Math.max(min, value - 1));
  const inc = () => onChange(Math.min(max, value + 1));

  const dims = size === "sm" ? "h-9" : "h-11";
  const btn = size === "sm" ? "w-9" : "w-11";
  const icon = size === "sm" ? 15 : 17;

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border border-hairline bg-surface",
        dims,
        className,
      )}
    >
      <button
        type="button"
        onClick={dec}
        disabled={value <= min}
        aria-label="Quitar uno"
        className={cn(
          "grid h-full place-items-center rounded-l-full text-ink transition-colors hover:bg-mist disabled:opacity-30 disabled:hover:bg-transparent",
          btn,
        )}
      >
        <Minus size={icon} />
      </button>
      <span className="min-w-8 text-center text-sm font-semibold tabular-nums text-ink">
        {value}
      </span>
      <button
        type="button"
        onClick={inc}
        disabled={value >= max}
        aria-label="Agregar uno"
        className={cn(
          "grid h-full place-items-center rounded-r-full text-ink transition-colors hover:bg-mist disabled:opacity-30 disabled:hover:bg-transparent",
          btn,
        )}
      >
        <Plus size={icon} />
      </button>
    </div>
  );
}
