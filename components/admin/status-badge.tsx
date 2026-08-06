import { STATUS_LABELS, type OrderStatus } from "@/lib/orders-types";
import { cn } from "@/lib/utils";

const tone: Record<OrderStatus, string> = {
  recibido: "bg-mist text-forest",
  en_preparacion: "bg-amber/15 text-[#9a6a16]",
  listo: "bg-basil/20 text-pine",
  entregado: "bg-forest/10 text-forest",
  cancelado: "bg-terracotta/10 text-terracotta",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        tone[status],
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
