"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Bell, BellOff, RefreshCw } from "lucide-react";
import { ComandaCard } from "@/components/admin/comanda-card";
import {
  fetchOrders,
  subscribeOrders,
  updateOrderStatus,
} from "@/lib/admin/orders-client";
import { enableAudio, playNewOrderSound } from "@/lib/admin/beep";
import {
  KDS_STATUSES,
  NEXT_STATUS,
  STATUS_LABELS,
  type AdminOrder,
} from "@/lib/orders-types";
import { cn } from "@/lib/utils";

export default function ComandasPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [now, setNow] = useState<number>(() => Date.now());
  const [soundOn, setSoundOn] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const knownRef = useRef<Set<string>>(new Set());
  const initRef = useRef(false);
  const soundOnRef = useRef(false);
  useEffect(() => {
    soundOnRef.current = soundOn;
  }, [soundOn]);

  const load = useCallback(async () => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    const list = await fetchOrders({ statuses: KDS_STATUSES, sinceISO: d.toISOString() });
    const fresh = list.filter(
      (o) => o.status === "recibido" && !knownRef.current.has(o.id),
    );
    if (initRef.current && soundOnRef.current && fresh.length > 0) playNewOrderSound();
    list.forEach((o) => knownRef.current.add(o.id));
    initRef.current = true;
    setOrders(list);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    const unsub = subscribeOrders(() => load());
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => {
      unsub();
      clearInterval(t);
    };
  }, [load]);

  async function handleAdvance(o: AdminOrder) {
    const next = NEXT_STATUS[o.status];
    if (!next) return;
    setBusyId(o.id);
    await updateOrderStatus(o.id, next);
    await load();
    setBusyId(null);
  }

  async function handleCancel(o: AdminOrder) {
    if (!window.confirm(`¿Cancelar el pedido #${o.order_number}?`)) return;
    setBusyId(o.id);
    await updateOrderStatus(o.id, "cancelado");
    await load();
    setBusyId(null);
  }

  function toggleSound() {
    if (!soundOn) {
      enableAudio();
      setSoundOn(true);
    } else {
      setSoundOn(false);
    }
  }

  const total = orders.length;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink md:text-3xl">
            Comandas
          </h1>
          <p className="mt-1 text-sm text-body">
            {loading ? "Cargando…" : `${total} ${total === 1 ? "pedido activo" : "pedidos activos"} · se actualiza solo`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => load()}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-hairline bg-surface px-4 text-sm font-medium text-body transition-colors hover:bg-mist"
          >
            <RefreshCw size={15} /> Actualizar
          </button>
          <button
            type="button"
            onClick={toggleSound}
            className={cn(
              "inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-colors",
              soundOn
                ? "bg-forest text-cream hover:bg-pine"
                : "border border-hairline bg-surface text-body hover:bg-mist",
            )}
          >
            {soundOn ? <Bell size={15} /> : <BellOff size={15} />}
            {soundOn ? "Sonido activado" : "Activar sonido"}
          </button>
        </div>
      </div>

      {!loading && total === 0 ? (
        <div className="grid place-items-center rounded-2xl border border-dashed border-hairline bg-surface/50 py-20 text-center">
          <div>
            <p className="arroba-watermark text-4xl font-semibold text-forest/30">@</p>
            <p className="mt-3 font-display text-lg font-semibold text-ink">
              No hay pedidos activos
            </p>
            <p className="mt-1 text-sm text-body">
              Los pedidos nuevos van a aparecer acá automáticamente.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-3">
          {KDS_STATUSES.map((status) => {
            const col = orders
              .filter((o) => o.status === status)
              .sort(
                (a, b) =>
                  new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
              );
            return (
              <section key={status} className="rounded-2xl bg-mist/40 p-3">
                <div className="mb-3 flex items-center justify-between px-1">
                  <h2 className="font-display text-base font-semibold text-ink">
                    {STATUS_LABELS[status]}
                  </h2>
                  <span className="grid h-6 min-w-6 place-items-center rounded-full bg-surface px-1.5 text-xs font-semibold text-forest">
                    {col.length}
                  </span>
                </div>
                <div className="flex flex-col gap-3">
                  {col.map((o) => (
                    <ComandaCard
                      key={o.id}
                      order={o}
                      now={now}
                      busy={busyId === o.id}
                      onAdvance={handleAdvance}
                      onCancel={handleCancel}
                    />
                  ))}
                  {col.length === 0 && (
                    <p className="px-1 py-6 text-center text-xs text-body">
                      Sin pedidos.
                    </p>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
