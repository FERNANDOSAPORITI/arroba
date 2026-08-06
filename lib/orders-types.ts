export type OrderStatus =
  | "recibido"
  | "en_preparacion"
  | "listo"
  | "entregado"
  | "cancelado";

export type OrderKind = "pickup" | "delivery";

export type AdminOrderItem = {
  id: string;
  product_id: string;
  name: string;
  quantity: number;
  unit_price: number;
  line_total: number;
  modifiers: { groupName: string; optionNames: string[] }[];
};

export type AdminOrder = {
  id: string;
  order_number: number;
  channel: string;
  customer_name: string;
  customer_phone: string;
  status: OrderStatus;
  order_type: OrderKind;
  zone_name: string | null;
  address_street: string | null;
  address_reference: string | null;
  schedule_text: string | null;
  payment_method: string;
  payment_status: string;
  subtotal: number;
  shipping: number;
  total: number;
  cash_with: number | null;
  change_amount: number | null;
  notes: string | null;
  created_at: string;
  started_at: string | null;
  ready_at: string | null;
  delivered_at: string | null;
  cancelled_at: string | null;
  order_items?: AdminOrderItem[];
};

export const STATUS_LABELS: Record<OrderStatus, string> = {
  recibido: "Recibido",
  en_preparacion: "En preparación",
  listo: "Listo",
  entregado: "Entregado",
  cancelado: "Cancelado",
};

/** Estados que se muestran en el tablero de comandas (activos). */
export const KDS_STATUSES: OrderStatus[] = ["recibido", "en_preparacion", "listo"];

/** Próximo estado al avanzar una comanda. */
export const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  recibido: "en_preparacion",
  en_preparacion: "listo",
  listo: "entregado",
};

export const NEXT_STATUS_LABEL: Partial<Record<OrderStatus, string>> = {
  recibido: "Empezar a preparar",
  en_preparacion: "Marcar listo",
  listo: "Marcar entregado",
};

export const PAYMENT_LABELS: Record<string, string> = {
  cash: "Efectivo",
  transfer: "Transferencia / MP",
  mercadopago: "Mercado Pago",
};

/* ---------- Tipos para crear pedidos (entrada del checkout) ---------- */

export type OrderItemInput = {
  product_id: string;
  name: string;
  quantity: number;
  unit_price: number;
  line_total: number;
  modifiers: { groupName: string; optionNames: string[] }[];
};

export type PlaceOrderInput = {
  customer_name: string;
  customer_phone: string;
  order_type: "pickup" | "delivery";
  zone_name?: string;
  address_street?: string;
  address_reference?: string;
  schedule_text?: string;
  payment_method: "cash" | "transfer";
  subtotal: number;
  shipping: number;
  total: number;
  cash_with?: number;
  change_amount?: number;
  notes?: string;
  items: OrderItemInput[];
};

export type PlaceOrderResult =
  | { ok: true; id: string; orderNumber: number }
  | { ok: false; reason: "not-configured" | "error"; message?: string };
