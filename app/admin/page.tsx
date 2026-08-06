"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ChefHat, ReceiptText, TrendingUp, ShoppingBag, Wallet, ArrowRight } from "lucide-react";
import { fetchOrders, subscribeOrders } from "@/lib/admin/orders-client";
import { StatusBadge } from "@/components/admin/status-badge";
import { KDS_STATUSES, type AdminOrder } from "@/lib/orders-types";
import { formatARS } from "@/lib/utils";

export default function AdminOverviewPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    const list = await fetchOrders({ sinceISO: d.toISOString(), limit: 200 });
    setOrders(list);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    const unsub = subscribeOrders(() => load());
    return () => unsub();
  }, [load]);

  const valid = orders.filter((o) => o.status !== "cancelado");
  const revenue = valid.reduce((acc, o) => acc + Number(o.total), 0);
  const count = valid.length;
  const avg = count ? revenue / count : 0;
  const open = orders.filter((o) => KDS_STATUSES.includes(o.status)).length;

  const recent = [...orders]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 6);

  const stats = [
    { label: "Ventas de hoy", value: formatARS(revenue), icon: Wallet },
    { label: "Pedidos de hoy", value: String(count), icon: ShoppingBag },
    { label: "Ticket promedio", value: formatARS(avg), icon: TrendingUp },
    { label: "Pedidos abiertos", value: String(open), icon: ChefHat },
  ];

  return (
    <div>
      <header className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-ink md:text-3xl">
          Resumen de hoy
        </h1>
        <p className="mt-1 text-sm text-body">
          {new Date().toLocaleDateString("es-AR", {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
        </p>
      </header>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="rounded-2xl border border-hairline bg-surface p-5">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-mist text-forest">
                <Icon size={20} />
              </span>
              <p className="mt-3 font-display text-2xl font-semibold text-ink">
                {loading ? "—" : s.value}
              </p>
              <p className="text-sm text-body">{s.label}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Link
          href="/admin/comandas"
          className="flex items-center justify-between rounded-2xl border border-hairline bg-forest p-5 text-cream transition-colors hover:bg-pine"
        >
          <span className="flex items-center gap-3">
            <ChefHat size={22} />
            <span className="font-medium">Ir a Comandas</span>
          </span>
          <ArrowRight size={18} />
        </Link>
        <Link
          href="/admin/pedidos"
          className="flex items-center justify-between rounded-2xl border border-hairline bg-surface p-5 text-ink transition-colors hover:bg-mist"
        >
          <span className="flex items-center gap-3">
            <ReceiptText size={22} className="text-forest" />
            <span className="font-medium">Ver todos los pedidos</span>
          </span>
          <ArrowRight size={18} />
        </Link>
      </div>

      <section className="mt-8">
        <h2 className="mb-3 font-display text-lg font-semibold text-ink">
          Últimos pedidos
        </h2>
        <div className="overflow-hidden rounded-2xl border border-hairline bg-surface">
          {recent.length === 0 ? (
            <p className="p-6 text-center text-sm text-body">
              {loading ? "Cargando…" : "Todavía no hay pedidos hoy."}
            </p>
          ) : (
            <ul className="divide-y divide-hairline">
              {recent.map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <span className="font-medium text-ink">#{o.order_number}</span>
                    <span className="ml-2 text-sm text-body">{o.customer_name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={o.status} />
                    <span className="text-sm font-semibold text-ink">
                      {formatARS(o.total)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
