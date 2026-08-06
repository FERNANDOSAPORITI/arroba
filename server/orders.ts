"use server";

import { getSupabasePublicServer } from "@/lib/supabase/server-public";
import type { PlaceOrderInput, PlaceOrderResult } from "@/lib/orders-types";

/**
 * Persiste el pedido en Supabase vía la función place_order (RPC).
 * Si Supabase no está configurado devuelve { ok:false, reason:'not-configured' }
 * y el checkout continúa con el flujo de WhatsApp (sin persistir).
 */
export async function placeOrder(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  const supabase = getSupabasePublicServer();
  if (!supabase) return { ok: false, reason: "not-configured" };

  const payload = { ...input, channel: "web" };
  const { data, error } = await supabase.rpc("place_order", { payload });

  if (error) return { ok: false, reason: "error", message: error.message };

  const row = Array.isArray(data) ? data[0] : data;
  if (!row?.id) return { ok: false, reason: "error", message: "Sin respuesta del servidor" };

  return { ok: true, id: String(row.id), orderNumber: Number(row.order_number) };
}
