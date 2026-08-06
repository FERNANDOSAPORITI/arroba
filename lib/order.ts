import type { CartLine } from "./cart-store";
import { site } from "./site";
import { formatARS } from "./utils";

export type Fulfillment = "pickup" | "delivery";
export type PaymentMethod = "cash" | "transfer";

export type OrderDraft = {
  id: string; // número de pedido legible, ej. "4821"
  createdAt: string; // ISO
  lines: CartLine[];
  subtotal: number;
  shipping: number;
  total: number;
  fulfillment: Fulfillment;
  zoneId?: string;
  zoneName?: string;
  customer: { name: string; phone: string };
  address?: { street: string; reference?: string };
  schedule?: string;
  payment: PaymentMethod;
  cashWith?: number;
  change?: number;
  notes?: string;
};

const STORAGE_KEY = "arroba:lastOrder";

/** Genera un número de pedido legible de 4 dígitos. */
export function generateOrderId(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

function lineLabel(line: CartLine): string {
  const mods = (line.modifiers ?? [])
    .map((m) => m.optionNames.join(", "))
    .filter(Boolean)
    .join("; ");
  const name = mods ? `${line.name} (${mods})` : line.name;
  return `• ${line.qty}x ${name} — ${formatARS(line.unitPrice * line.qty)}`;
}

/** Construye el texto del pedido para enviar por WhatsApp (sin codificar). */
export function buildWhatsAppText(o: OrderDraft): string {
  const lines: string[] = [];
  lines.push(`*Nuevo pedido — Arroba* 🥟`);
  lines.push(`Pedido #${o.id}`);
  lines.push("");
  lines.push("*Detalle*");
  o.lines.forEach((l) => lines.push(lineLabel(l)));
  lines.push("");
  lines.push(`Subtotal: ${formatARS(o.subtotal)}`);
  if (o.fulfillment === "delivery") {
    lines.push(`Envío: ${formatARS(o.shipping)}${o.zoneName ? ` (${o.zoneName})` : ""}`);
  }
  lines.push(`*Total: ${formatARS(o.total)}*`);
  lines.push("");

  if (o.fulfillment === "delivery") {
    lines.push(`🛵 *Entrega:* Delivery${o.zoneName ? ` — ${o.zoneName}` : ""}`);
    if (o.address) {
      lines.push(`📍 Dirección: ${o.address.street}`);
      if (o.address.reference) lines.push(`   Referencia: ${o.address.reference}`);
    }
  } else {
    lines.push(`🏠 *Entrega:* Retiro en el local`);
    lines.push(`📍 ${site.location.address}`);
  }

  if (o.schedule) lines.push(`🕐 Cuándo: ${o.schedule}`);

  if (o.payment === "cash") {
    let pay = `💵 Pago: Efectivo`;
    if (o.cashWith && o.cashWith > 0) {
      pay += ` (paga con ${formatARS(o.cashWith)}`;
      if (o.change !== undefined && o.change >= 0) pay += `, vuelto ${formatARS(o.change)}`;
      pay += ")";
    }
    lines.push(pay);
  } else {
    lines.push(`💳 Pago: Transferencia / Mercado Pago (alias: ${site.payments.transfer.alias})`);
  }

  if (o.notes) {
    lines.push("");
    lines.push(`📝 Aclaraciones: ${o.notes}`);
  }

  lines.push("");
  lines.push(`👤 Cliente: ${o.customer.name} — ${o.customer.phone}`);

  return lines.join("\n");
}

/** Arma el link wa.me con el pedido pre-cargado. */
export function buildWhatsAppUrl(o: OrderDraft): string {
  const text = encodeURIComponent(buildWhatsAppText(o));
  return `https://wa.me/${site.whatsapp.number}?text=${text}`;
}

export function saveLastOrder(o: OrderDraft) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(o));
  } catch {
    /* sessionStorage no disponible */
  }
}

export function loadLastOrder(): OrderDraft | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as OrderDraft) : null;
  } catch {
    return null;
  }
}
