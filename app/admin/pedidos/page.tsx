"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronDown, Search, Bike, Store } from "lucide-react";
import {
  fetchOrders,
  subscribeOrders,
  updateOrderStatus,
  updatePaymentStatus,
} from "@/lib/admin/orders-client";
import { StatusBadge } from "@/components/admin/status-badge";
import {
  NEXT_STATUS,
  NEXT_STATUS_LABEL,
  PAYMENT_LABELS,
  STATUS_LABELS,
  type AdminOrder,
  type OrderStatus,
} from "@/lib/orders-types";
import { cn, formatARS } from "@/lib/utils";

const STATUS_FILTERS: ("all" | OrderStatus)[] = [
  "all",
  "recibido",
  "en_preparacion",
  "listo",
  "entregado",
  "cancelado",
];

export default function PedidosPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const [typeFilter, setTypeFilter] = useState<"all" | "pickup" | "delivery">("all");
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const list = await fetchOrders({ limit: 200 });
    setOrders(list);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    const unsub = subscribeOrders(() => load());
    return () => unsub();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (typeFilter !== "all" && o.order_type !== typeFilter) return false;
      if (q) {
        const hay =
          String(o.order_number).includes(q) ||
          o.customer_name.toLowerCase().includes(q) ||
          (o.customer_phone ?? "").toLowerCase().includes(q);
        if (!hay) return false;
      }
      return true;
    });
  }, [orders, statusFilter, typeFilter, search]);

  async function advance(o: AdminOrder) {
    const next = NEXT_STATUS[o.status];
    if (!next) return;
    setBusyId(o.id);
    await updateOrderStatus(o.id, next);
    await load();
    setBusyId(null);
  }
  async function cancel(o: AdminOrder) {
    if (!window.confirm(`¿Cancelar el pedido #${o.order_number}?`)) return;
    setBusyId(o.id);
    await updateOrderStatus(o.id, "cancelado");
    await load();
    setBusyId(null);
  }
  async function togglePaid(o: AdminOrder) {
    setBusyId(o.id);
    await updatePaymentStatus(o.id, o.payment_status === "pagado" ? "pendiente" : "pagado");
    await load();
    setBusyId(null);
  }

  return (
    <div>
      <header className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-ink md:text-3xl">Pedidos</h1>
        <p className="mt-1 text-sm text-body">
          {loading ? "Cargando…" : `${filtered.length} de ${orders.length} pedidos`}
        </p>
      </header>

      {/* Filtros */}
      <div className="mb-5 flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={cn(
                "rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
                statusFilter === s
                  ? "bg-forest text-cream"
                  : "border border-hairline bg-surface text-body hover:bg-mist",
              )}
            >
              {s === "all" ? "Todos" : STATUS_LABELS[s]}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex gap-2">
            {(["all", "pickup", "delivery"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
                  typeFilter === t
                    ? "bg-ink text-cream"
                    : "border border-hairline bg-surface text-body hover:bg-mist",
                )}
              >
                {t === "all" ? "Retiro y delivery" : t === "pickup" ? "Retiro" : "Delivery"}
              </button>
            ))}
          </div>
          <div className="relative flex-1 sm:max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-body" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por #, nombre o teléfono"
              className="h-10 w-full rounded-full border border-hairline bg-surface pl-9 pr-3 text-sm text-ink outline-none focus:border-forest"
            />
          </div>
        </div>
      </div>

      {/* Lista */}
      <div className="overflow-hidden rounded-2xl border border-hairline bg-surface">
        {filtered.length === 0 ? (
          <p className="p-8 text-center text-sm text-body">
            {loading ? "Cargando…" : "No hay pedidos que coincidan."}
          </p>
        ) : (
          <ul className="divide-y divide-hairline">
            {filtered.map((o) => {
              const isOpen = expanded === o.id;
              const next = NEXT_STATUS[o.status];
              return (
                <li key={o.id}>
                  <button
                    type="button"
                    onClick={() => setExpanded(isOpen ? null : o.id)}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-cream"
                  >
                    <span className="font-display text-base font-semibold text-ink">
                      #{o.order_number}
                    </span>
                    <span className="hidden text-body sm:inline">
                      {o.order_type === "delivery" ? (
                        <Bike size={15} className="inline" />
                      ) : (
                        <Store size={15} className="inline" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm text-ink">
                      {o.customer_name}
                    </span>
                    <span className="hidden text-xs text-body md:inline">
                      {new Date(o.created_at).toLocaleString("es-AR", {
                        day: "2-digit",
                        month: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <StatusBadge status={o.status} />
                    <span className="w-24 text-right text-sm font-semibold text-ink">
                      {formatARS(o.total)}
                    </span>
                    <ChevronDown
                      size={16}
                      className={cn("text-body transition-transform", isOpen && "rotate-180")}
                    />
                  </button>

                  {isOpen && (
                    <div className="border-t border-hairline bg-cream/50 px-4 py-4">
                      <div className="grid gap-4 md:grid-cols-[1fr_280px]">
                        <div>
                          <ul className="flex flex-col gap-1.5">
                            {o.order_items?.map((it) => (
                              <li key={it.id} className="text-sm">
                                <span className="font-medium text-ink">
                                  {it.quantity}× {it.name}
                                </span>
                                <span className="text-body"> — {formatARS(it.line_total)}</span>
                                {it.modifiers?.length > 0 && (
                                  <span className="block pl-4 text-xs text-body">
                                    {it.modifiers
                                      .map((m) => `${m.groupName}: ${m.optionNames.join(", ")}`)
                                      .join(" · ")}
                                  </span>
                                )}
                              </li>
                            ))}
                          </ul>
                          {o.notes && (
                            <p className="mt-3 rounded-lg bg-amber/10 p-2 text-xs text-[#8a5a12]">
                              📝 {o.notes}
                            </p>
                          )}
                        </div>

                        <div className="space-y-1.5 text-sm text-body md:border-l md:border-hairline md:pl-4">
                          <p>
                            <span className="text-ink/70">Entrega:</span>{" "}
                            {o.order_type === "delivery"
                              ? `Delivery${o.zone_name ? ` — ${o.zone_name}` : ""}`
                              : "Retiro en local"}
                          </p>
                          {o.address_street && <p>📍 {o.address_street}</p>}
                          {o.schedule_text && <p>🕐 {o.schedule_text}</p>}
                          <p>
                            <span className="text-ink/70">Pago:</span>{" "}
                            {PAYMENT_LABELS[o.payment_method] ?? o.payment_method} ·{" "}
                            <span
                              className={
                                o.payment_status === "pagado" ? "text-pine" : "text-terracotta"
                              }
                            >
                              {o.payment_status}
                            </span>
                          </p>
                          {o.customer_phone && (
                            <p>
                              <a
                                href={`https://wa.me/${o.customer_phone.replace(/[^0-9]/g, "")}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-forest underline-offset-2 hover:underline"
                              >
                                {o.customer_phone}
                              </a>
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {next && (
                          <button
                            type="button"
                            disabled={busyId === o.id}
                            onClick={() => advance(o)}
                            className="h-9 rounded-full bg-forest px-4 text-sm font-medium text-cream hover:bg-pine disabled:opacity-50"
                          >
                            {NEXT_STATUS_LABEL[o.status]}
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busyId === o.id}
                          onClick={() => togglePaid(o)}
                          className="h-9 rounded-full border border-hairline bg-surface px-4 text-sm font-medium text-body hover:bg-mist disabled:opacity-50"
                        >
                          {o.payment_status === "pagado" ? "Marcar pendiente" : "Marcar pagado"}
                        </button>
                        {o.status !== "cancelado" && o.status !== "entregado" && (
                          <button
                            type="button"
                            disabled={busyId === o.id}
                            onClick={() => cancel(o)}
                            className="h-9 rounded-full border border-hairline bg-surface px-4 text-sm font-medium text-terracotta hover:bg-terracotta/10 disabled:opacity-50"
                          >
                            Cancelar
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
