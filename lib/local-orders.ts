"use client";

/**
 * Almacén de pedidos en localStorage (modo sin Supabase).
 * ⚠️ Los datos viven SOLO en este navegador/dispositivo. Sirve para probar y
 * para una operación de un solo dispositivo. Para usar en varios dispositivos
 * (que la cocina vea pedidos de los clientes), hay que conectar Supabase.
 */

import type { AdminOrder, OrderStatus, PlaceOrderInput } from "./orders-types";

const ORDERS_KEY = "arroba:orders";
const COUNTER_KEY = "arroba:orderCounter";
const CHANGE_EVENT = "arroba:orders-changed";

function read(): AdminOrder[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    return raw ? (JSON.parse(raw) as AdminOrder[]) : [];
  } catch {
    return [];
  }
}

function write(list: AdminOrder[]): void {
  try {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(list));
    // Notifica a la misma pestaña (el evento "storage" solo dispara en otras).
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    /* sin espacio o sin acceso a localStorage */
  }
}

function nextNumber(): number {
  let cur = 1000;
  try {
    cur = Number(localStorage.getItem(COUNTER_KEY) || "1000");
  } catch {
    /* noop */
  }
  const next = cur + 1;
  try {
    localStorage.setItem(COUNTER_KEY, String(next));
  } catch {
    /* noop */
  }
  return next;
}

export function localCreateOrder(input: PlaceOrderInput): {
  id: string;
  orderNumber: number;
} {
  const orderNumber = nextNumber();
  const id = `local-${orderNumber}`;
  const nowIso = new Date().toISOString();

  const order: AdminOrder = {
    id,
    order_number: orderNumber,
    channel: "web",
    customer_name: input.customer_name,
    customer_phone: input.customer_phone,
    status: "recibido",
    order_type: input.order_type,
    zone_name: input.zone_name ?? null,
    address_street: input.address_street ?? null,
    address_reference: input.address_reference ?? null,
    schedule_text: input.schedule_text ?? null,
    payment_method: input.payment_method,
    payment_status: "pendiente",
    subtotal: input.subtotal,
    shipping: input.shipping,
    total: input.total,
    cash_with: input.cash_with ?? null,
    change_amount: input.change_amount ?? null,
    notes: input.notes ?? null,
    created_at: nowIso,
    started_at: null,
    ready_at: null,
    delivered_at: null,
    cancelled_at: null,
    order_items: input.items.map((it, i) => ({ id: `${id}-${i}`, ...it })),
  };

  const list = read();
  list.unshift(order);
  write(list);
  return { id, orderNumber };
}

export function localGetOrders(): AdminOrder[] {
  return read();
}

export function localUpdateStatus(id: string, status: OrderStatus): void {
  const list = read();
  const o = list.find((x) => x.id === id);
  if (!o) return;
  o.status = status;
  const nowIso = new Date().toISOString();
  if (status === "en_preparacion" && !o.started_at) o.started_at = nowIso;
  if (status === "listo" && !o.ready_at) o.ready_at = nowIso;
  if (status === "entregado" && !o.delivered_at) o.delivered_at = nowIso;
  if (status === "cancelado" && !o.cancelled_at) o.cancelled_at = nowIso;
  write(list);
}

export function localUpdatePayment(
  id: string,
  payment_status: "pendiente" | "pagado",
): void {
  const list = read();
  const o = list.find((x) => x.id === id);
  if (!o) return;
  o.payment_status = payment_status;
  write(list);
}

export function localSubscribe(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => cb();
  window.addEventListener(CHANGE_EVENT, handler); // misma pestaña
  window.addEventListener("storage", handler); // otras pestañas del mismo navegador
  return () => {
    window.removeEventListener(CHANGE_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}
