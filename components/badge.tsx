import { cn } from "@/lib/utils";

const toneByTag: Record<string, string> = {
  Picante: "bg-terracotta/10 text-terracotta",
  Veggie: "bg-basil/15 text-pine",
  Gourmet: "bg-amber/15 text-[#9a6a16]",
  Estrella: "bg-amber/15 text-[#9a6a16]",
  Dulce: "bg-terracotta/10 text-terracotta",
  Docena: "bg-mist text-forest",
  Combo: "bg-mist text-forest",
  Clásica: "bg-mist text-forest",
  Bebida: "bg-mist text-forest",
};

export function Badge({
  children,
  tag,
  className,
}: {
  children: React.ReactNode;
  tag?: string;
  className?: string;
}) {
  const tone = (tag && toneByTag[tag]) || "bg-mist text-forest";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        tone,
        className,
      )}
    >
      {children}
    </span>
  );
}
