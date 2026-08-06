"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Store, Bike, Banknote, CreditCard } from "lucide-react";
import { WhatsappIcon } from "@/components/brand-icons";
import { useCartStore, selectSubtotal } from "@/lib/cart-store";
import { useCartHydrated } from "@/lib/use-cart-hydrated";
import { ProductImage } from "@/components/product-image";
import { Button } from "@/components/button";
import { site } from "@/lib/site";
import { cn, formatARS } from "@/lib/utils";
import {
  buildWhatsAppUrl,
  generateOrderId,
  saveLastOrder,
  type Fulfillment,
  type OrderDraft,
  type PaymentMethod,
} from "@/lib/order";
import { placeOrder } from "@/server/orders";
import type { PlaceOrderInput } from "@/lib/orders-types";
import { isSupabaseConfigured } from "@/lib/supabase/browser";
import { localCreateOrder } from "@/lib/local-orders";

const zones = site.fulfillment.delivery.zones;

export default function CheckoutPage() {
  const router = useRouter();
  const hydrated = useCartHydrated();
  const lines = useCartStore((s) => s.lines);
  const subtotal = useCartStore(selectSubtotal);
  const clear = useCartStore((s) => s.clear);

  const [fulfillment, setFulfillment] = useState<Fulfillment>("pickup");
  const [zoneId, setZoneId] = useState(zones[0]?.id ?? "");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [street, setStreet] = useState("");
  const [reference, setReference] = useState("");
  const [scheduleMode, setScheduleMode] = useState<"asap" | "scheduled">("asap");
  const [scheduleValue, setScheduleValue] = useState("");
  const [payment, setPayment] = useState<PaymentMethod>("cash");
  const [cashWith, setCashWith] = useState("");
  const [notes, setNotes] = useState("");
  const [showErrors, setShowErrors] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const zone = useMemo(() => zones.find((z) => z.id === zoneId), [zoneId]);
  const shipping = fulfillment === "delivery" ? zone?.cost ?? 0 : 0;
  const total = subtotal + shipping;

  const minRequired =
    fulfillment === "delivery"
      ? Math.max(site.fulfillment.delivery.generalMinOrder, zone?.minOrder ?? 0)
      : 0;
  const belowMin = fulfillment === "delivery" && subtotal < minRequired;

  const cashWithNum = cashWith ? Number(cashWith) : undefined;
  const change =
    payment === "cash" && cashWithNum !== undefined ? cashWithNum - total : undefined;
  const cashTooLow = change !== undefined && change < 0;

  const valid =
    lines.length > 0 &&
    name.trim().length > 1 &&
    phone.trim().length >= 6 &&
    !belowMin &&
    !cashTooLow &&
    (fulfillment === "pickup" || (Boolean(zoneId) && street.trim().length > 3)) &&
    (scheduleMode === "asap" || scheduleValue !== "");

  async function handleSubmit() {
    if (!valid || submitting) {
      setShowErrors(true);
      return;
    }
    setSubmitting(true);

    // Abrimos una pestaña ahora (dentro del gesto del usuario) para que el
    // navegador no bloquee la apertura de WhatsApp después del await.
    const waWindow =
      typeof window !== "undefined" ? window.open("about:blank", "_blank") : null;

    let schedule = "Lo antes posible";
    if (scheduleMode === "scheduled" && scheduleValue) {
      const d = new Date(scheduleValue);
      schedule = d.toLocaleString("es-AR", {
        weekday: "short",
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
    }

    const input: PlaceOrderInput = {
      customer_name: name.trim(),
      customer_phone: phone.trim(),
      order_type: fulfillment,
      zone_name: fulfillment === "delivery" ? zone?.name : undefined,
      address_street: fulfillment === "delivery" ? street.trim() : undefined,
      address_reference:
        fulfillment === "delivery" ? reference.trim() || undefined : undefined,
      schedule_text: schedule,
      payment_method: payment,
      subtotal,
      shipping,
      total,
      cash_with: payment === "cash" ? cashWithNum : undefined,
      change_amount:
        payment === "cash" && change !== undefined && change >= 0 ? change : undefined,
      notes: notes.trim() || undefined,
      items: lines.map((l) => ({
        product_id: l.productId,
        name: l.name,
        quantity: l.qty,
        unit_price: l.unitPrice,
        line_total: l.unitPrice * l.qty,
        modifiers: l.modifiers ?? [],
      })),
    };

    // Persistimos el pedido: en Supabase si está configurado, o en localStorage
    // (modo local). Si algo falla, igual seguimos con WhatsApp para no perder la venta.
    let id = generateOrderId();
    if (isSupabaseConfigured) {
      try {
        const res = await placeOrder(input);
        if (res.ok) id = String(res.orderNumber);
      } catch {
        /* si falla la DB, seguimos con número local */
      }
    } else {
      try {
        const res = localCreateOrder(input);
        id = String(res.orderNumber);
      } catch {
        /* localStorage no disponible: número local */
      }
    }

    const order: OrderDraft = {
      id,
      createdAt: new Date().toISOString(),
      lines,
      subtotal,
      shipping,
      total,
      fulfillment,
      zoneId: fulfillment === "delivery" ? zoneId : undefined,
      zoneName: fulfillment === "delivery" ? zone?.name : undefined,
      customer: { name: name.trim(), phone: phone.trim() },
      address:
        fulfillment === "delivery"
          ? { street: street.trim(), reference: reference.trim() || undefined }
          : undefined,
      schedule,
      payment,
      cashWith: payment === "cash" ? cashWithNum : undefined,
      change: payment === "cash" ? change : undefined,
      notes: notes.trim() || undefined,
    };

    saveLastOrder(order);
    const url = buildWhatsAppUrl(order);
    if (waWindow) waWindow.location.href = url;
    clear();
    router.push(`/pedido/${id}`);
  }

  if (!hydrated) return <div className="container-x min-h-[50vh] py-16" />;

  if (lines.length === 0) {
    return (
      <div className="container-x flex min-h-[50vh] flex-col items-center justify-center gap-5 py-16 text-center">
        <h1 className="font-display text-2xl font-semibold text-ink">
          No hay nada para finalizar
        </h1>
        <p className="text-body">Agregá algunas empanadas antes de continuar.</p>
        <Button href="/menu" size="lg">
          Ver el menú <ArrowRight size={18} />
        </Button>
      </div>
    );
  }

  return (
    <div className="container-x py-10 md:py-14">
      <h1 className="text-3xl font-semibold tracking-tight text-ink md:text-4xl">
        Finalizar pedido
      </h1>
      <p className="mt-2 max-w-xl text-body">
        Completá tus datos y te llevamos al WhatsApp con el pedido listo para enviar.
      </p>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        {/* ---------- Formulario ---------- */}
        <div className="flex flex-col gap-10">
          {/* Entrega */}
          <section>
            <h2 className="mb-4 font-display text-xl font-semibold text-ink">¿Cómo lo querés?</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <OptionCard
                active={fulfillment === "pickup"}
                onClick={() => setFulfillment("pickup")}
                icon={<Store size={20} />}
                title="Retiro en el local"
                subtitle={site.fulfillment.pickup.etaText}
              />
              <OptionCard
                active={fulfillment === "delivery"}
                onClick={() => setFulfillment("delivery")}
                icon={<Bike size={20} />}
                title="Delivery"
                subtitle={site.fulfillment.delivery.etaText}
              />
            </div>

            {fulfillment === "pickup" && (
              <div className="mt-3 rounded-xl bg-mist/60 p-4 text-sm text-body">
                Retirás en <span className="font-medium text-ink">{site.location.address}</span>.
                Te avisamos por WhatsApp cuando esté listo.
              </div>
            )}

            {fulfillment === "delivery" && (
              <div className="mt-4 grid gap-4">
                <Field label="Zona de entrega">
                  <select
                    value={zoneId}
                    onChange={(e) => setZoneId(e.target.value)}
                    className="h-11 w-full rounded-xl border border-hairline bg-surface px-3 text-ink outline-none focus:border-forest"
                  >
                    {zones.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.name} — envío {formatARS(z.cost)} (mín. {formatARS(z.minOrder)})
                      </option>
                    ))}
                  </select>
                </Field>
                <Field
                  label="Dirección"
                  error={showErrors && street.trim().length <= 3 ? "Ingresá tu dirección." : undefined}
                >
                  <input
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="Calle, número, piso/depto"
                    className="h-11 w-full rounded-xl border border-hairline bg-surface px-3 text-ink outline-none placeholder:text-body/60 focus:border-forest"
                  />
                </Field>
                <Field label="Referencia / aclaración (opcional)">
                  <input
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    placeholder="Timbre, entre calles, color del edificio…"
                    className="h-11 w-full rounded-xl border border-hairline bg-surface px-3 text-ink outline-none placeholder:text-body/60 focus:border-forest"
                  />
                </Field>
              </div>
            )}
          </section>

          {/* Datos */}
          <section>
            <h2 className="mb-4 font-display text-xl font-semibold text-ink">Tus datos</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Nombre"
                error={showErrors && name.trim().length <= 1 ? "Ingresá tu nombre." : undefined}
              >
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Tu nombre"
                  className="h-11 w-full rounded-xl border border-hairline bg-surface px-3 text-ink outline-none placeholder:text-body/60 focus:border-forest"
                />
              </Field>
              <Field
                label="WhatsApp / teléfono"
                error={showErrors && phone.trim().length < 6 ? "Ingresá un teléfono válido." : undefined}
              >
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  type="tel"
                  placeholder="11 2233 4455"
                  className="h-11 w-full rounded-xl border border-hairline bg-surface px-3 text-ink outline-none placeholder:text-body/60 focus:border-forest"
                />
              </Field>
            </div>
          </section>

          {/* Cuándo */}
          <section>
            <h2 className="mb-4 font-display text-xl font-semibold text-ink">¿Para cuándo?</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <OptionCard
                active={scheduleMode === "asap"}
                onClick={() => setScheduleMode("asap")}
                title="Lo antes posible"
                subtitle="Lo preparamos ya"
              />
              <OptionCard
                active={scheduleMode === "scheduled"}
                onClick={() => setScheduleMode("scheduled")}
                title="Programar"
                subtitle="Elegí día y hora"
              />
            </div>
            {scheduleMode === "scheduled" && (
              <div className="mt-4">
                <Field
                  label="Día y hora"
                  error={showErrors && !scheduleValue ? "Elegí día y hora." : undefined}
                >
                  <input
                    type="datetime-local"
                    value={scheduleValue}
                    onChange={(e) => setScheduleValue(e.target.value)}
                    className="h-11 w-full rounded-xl border border-hairline bg-surface px-3 text-ink outline-none focus:border-forest"
                  />
                </Field>
              </div>
            )}
          </section>

          {/* Pago */}
          <section>
            <h2 className="mb-4 font-display text-xl font-semibold text-ink">¿Cómo pagás?</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <OptionCard
                active={payment === "cash"}
                onClick={() => setPayment("cash")}
                icon={<Banknote size={20} />}
                title="Efectivo"
                subtitle="Al recibir o retirar"
              />
              <OptionCard
                active={payment === "transfer"}
                onClick={() => setPayment("transfer")}
                icon={<CreditCard size={20} />}
                title="Transferencia / MP"
                subtitle="Te pasamos el alias"
              />
            </div>

            {payment === "cash" && (
              <div className="mt-4">
                <Field
                  label="¿Con cuánto pagás? (opcional, para el vuelto)"
                  error={showErrors && cashTooLow ? "El monto es menor al total." : undefined}
                >
                  <input
                    value={cashWith}
                    onChange={(e) => setCashWith(e.target.value.replace(/[^0-9]/g, ""))}
                    inputMode="numeric"
                    placeholder="Ej: 30000"
                    className="h-11 w-full rounded-xl border border-hairline bg-surface px-3 text-ink outline-none placeholder:text-body/60 focus:border-forest"
                  />
                </Field>
                {change !== undefined && change >= 0 && (
                  <p className="mt-2 text-sm text-pine">
                    Tu vuelto sería <span className="font-semibold">{formatARS(change)}</span>.
                  </p>
                )}
              </div>
            )}

            {payment === "transfer" && (
              <div className="mt-3 rounded-xl bg-mist/60 p-4 text-sm text-body">
                Alias: <span className="font-medium text-ink">{site.payments.transfer.alias}</span>.
                Coordinamos la transferencia por WhatsApp al confirmar.
              </div>
            )}
          </section>

          {/* Aclaraciones */}
          <section>
            <h2 className="mb-4 font-display text-xl font-semibold text-ink">Aclaraciones</h2>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="Algo que tengamos que saber (alergias, sin cebolla, etc.)"
              className="w-full rounded-xl border border-hairline bg-surface p-3 text-ink outline-none placeholder:text-body/60 focus:border-forest"
            />
          </section>
        </div>

        {/* ---------- Resumen ---------- */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-hairline bg-surface p-6">
            <h2 className="font-display text-xl font-semibold text-ink">Tu pedido</h2>

            <ul className="mt-4 flex flex-col gap-3">
              {lines.map((line) => (
                <li key={line.key} className="flex gap-3">
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-hairline">
                    <ProductImage src={line.image} alt={line.name} sizes="48px" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">
                      {line.qty}× {line.name}
                    </p>
                    {line.modifiers && line.modifiers.length > 0 && (
                      <p className="truncate text-xs text-body">
                        {line.modifiers.map((m) => m.optionNames.join(", ")).join(" · ")}
                      </p>
                    )}
                  </div>
                  <span className="text-sm font-medium text-ink">
                    {formatARS(line.unitPrice * line.qty)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-5 space-y-2 border-t border-hairline pt-4 text-sm">
              <Row label="Subtotal" value={formatARS(subtotal)} />
              {fulfillment === "delivery" && (
                <Row label={`Envío${zone ? ` · ${zone.name}` : ""}`} value={formatARS(shipping)} />
              )}
              <div className="flex items-center justify-between border-t border-hairline pt-3">
                <span className="font-display text-lg font-semibold text-ink">Total</span>
                <span className="font-display text-xl font-semibold text-ink">
                  {formatARS(total)}
                </span>
              </div>
            </div>

            {belowMin && (
              <p className="mt-4 rounded-xl bg-terracotta/10 p-3 text-sm font-medium text-terracotta">
                El mínimo para {zone?.name} es {formatARS(minRequired)}. Te faltan{" "}
                {formatARS(minRequired - subtotal)} para poder pedir delivery.
              </p>
            )}

            <button
              type="button"
              onClick={handleSubmit}
              disabled={!valid || submitting}
              className={cn(
                "mt-5 flex h-13 w-full items-center justify-center gap-2 rounded-full px-6 text-base font-medium transition-all",
                valid && !submitting
                  ? "bg-forest text-cream hover:bg-pine active:scale-[0.98]"
                  : "cursor-not-allowed bg-hairline text-body",
              )}
            >
              <WhatsappIcon size={19} />
              {submitting ? "Enviando…" : "Enviar pedido por WhatsApp"}
            </button>

            <p className="mt-3 text-center text-xs text-body">
              Se abrirá WhatsApp con tu pedido listo. Confirmás enviándolo.
            </p>

            <Link
              href="/menu"
              className="mt-3 block text-center text-sm font-medium text-forest hover:text-pine"
            >
              Seguir agregando
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ---------- Subcomponentes ---------- */

function OptionCard({
  active,
  onClick,
  icon,
  title,
  subtitle,
}: {
  active: boolean;
  onClick: () => void;
  icon?: React.ReactNode;
  title: string;
  subtitle?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex items-start gap-3 rounded-xl border p-4 text-left transition-all",
        active ? "border-forest bg-mist" : "border-hairline bg-surface hover:border-forest/40",
      )}
    >
      {icon && (
        <span
          className={cn(
            "mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg",
            active ? "bg-forest text-cream" : "bg-mist text-forest",
          )}
        >
          {icon}
        </span>
      )}
      <span>
        <span className="block font-medium text-ink">{title}</span>
        {subtitle && <span className="mt-0.5 block text-sm text-body">{subtitle}</span>}
      </span>
    </button>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink">{label}</span>
      {children}
      {error && <span className="mt-1.5 block text-sm font-medium text-terracotta">{error}</span>}
    </label>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-body">
      <span>{label}</span>
      <span className="font-medium text-ink">{value}</span>
    </div>
  );
}
