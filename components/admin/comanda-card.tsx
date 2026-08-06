"use client";

import { Bike, Store, Clock, ArrowRight, X } from "lucide-react";
import type { AdminOrder } from "@/lib/orders-types";
import { NEXT_STATUS, NEXT_STATUS_LABEL, PAYMENT_LABELS } from "@/lib/orders-types";
import { cn, formatARS } from "@/lib/utils";

function elapsedLabel(min: number): string {
  if (min < 1) return "recién";
  if (min < 60) return `${Math.floor(min)} min`;
  const h = Math.floor(min / 60);
  const m = Math.floor(min % 60);
  return `${h}h ${m}m`;
}

export function ComandaCard({
  order,
  now,
  onAdvance,
  onCancel,
  busy,
}: {
  order: AdminOrder;
  now: number;
  onAdvance: (o: AdminOrder) => void;
  onCancel: (o: AdminOrder) => void;
  busy?: boolean;
}) {
  const elapsedMin = (now - new Date(order.created_at).getTime()) / 60000;
  const tone =
    elapsedMin > 20
      ? "bg-terracotta/10 text-terracotta"
      : elapsedMin > 10
        ? "bg-amber/15 text-[#9a6a16]"
        : "bg-mist text-forest";

  const next = NEXT_STATUS[order.status];
  const nextLabel = NEXT_STATUS_LABEL[order.status];

  return (
    <article className="rounded-2xl border border-hairline bg-surface p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="font-display text-lg font-semibold text-ink">
            #{order.order_number}
          </span>
          <span
            className={cn(
              "ml-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
              tone,
            )}
          >
            <Clock size={12} /> {elapsedLabel(elapsedMin)}
          </span>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-cream px-2 py-1 text-xs font-medium text-body">
          {order.order_type === "delivery" ? <Bike size={13} /> : <Store size={13} />}
          {order.order_type === "delivery" ? order.zone_name ?? "Delivery" : "Retiro"}
        </span>
      </div>

      <p className="mt-1 text-sm font-medium text-ink">{order.customer_name}</p>
      {order.address_street && (
        <p className="text-xs text-body">📍 {order.address_street}</p>
      )}
      {order.schedule_text && order.schedule_text !== "Lo antes posible" && (
        <p className="text-xs font-medium text-pine">🕐 {order.schedule_text}</p>
      )}

      <ul className="mt-3 flex flex-col gap-1.5 border-t border-hairline pt-3">
        {order.order_items?.map((it) => (
          <li key={it.id} className="text-sm">
            <span className="font-medium text-ink">
              {it.quantity}× {it.name}
            </span>
            {it.modifiers?.length > 0 && (
              <span className="block pl-4 text-xs text-body">
                {it.modifiers.map((m) => m.optionNames.join(", ")).join(" · ")}
              </span>
            )}
          </li>
        ))}
      </ul>

      {order.notes && (
        <p className="mt-3 rounded-lg bg-amber/10 p-2 text-xs text-[#8a5a12]">
          📝 {order.notes}
        </p>
      )}

      <div className="mt-3 flex items-center justify-between border-t border-hairline pt-3">
        <div className="text-xs text-body">
          {PAYMENT_LABELS[order.payment_method] ?? order.payment_method}
          {order.payment_method === "cash" && order.cash_with
            ? ` · paga ${formatARS(order.cash_with)}`
            : ""}
        </div>
        <span className="font-display text-base font-semibold text-ink">
          {formatARS(order.total)}
        </span>
      </div>

      <div className="mt-3 flex items-center gap-2">
        {next && nextLabel && (
          <button
            type="button"
            disabled={busy}
            onClick={() => onAdvance(order)}
            className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-forest px-3 text-sm font-medium text-cream transition-colors hover:bg-pine disabled:opacity-50"
          >
            {nextLabel} <ArrowRight size={15} />
          </button>
        )}
        <button
          type="button"
          disabled={busy}
          onClick={() => onCancel(order)}
          aria-label="Cancelar pedido"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-hairline text-body transition-colors hover:border-terracotta/40 hover:text-terracotta disabled:opacity-50"
        >
          <X size={16} />
        </button>
      </div>
    </article>
  );
}
