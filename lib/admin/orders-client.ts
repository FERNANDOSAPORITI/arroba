"use client";

import { getSupabaseBrowser, isSupabaseConfigured } from "@/lib/supabase/browser";
import type { AdminOrder, OrderStatus } from "@/lib/orders-types";
import {
  localGetOrders,
  localSubscribe,
  localUpdatePayment,
  localUpdateStatus,
} from "@/lib/local-orders";

const SELECT = "*, order_items(*)";

export async function fetchOrders(
  params: {
    statuses?: OrderStatus[];
    sinceISO?: string;
    limit?: number;
  } = {},
): Promise<AdminOrder[]> {
  // --- Modo local (sin Supabase) ---
  if (!isSupabaseConfigured) {
    let list = localGetOrders();
    if (params.statuses) list = list.filter((o) => params.statuses!.includes(o.status));
    if (params.sinceISO) list = list.filter((o) => o.created_at >= params.sinceISO!);
    list = [...list].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );
    if (params.limit) list = list.slice(0, params.limit);
    return list;
  }

  // --- Modo Supabase ---
  const sb = getSupabaseBrowser();
  if (!sb) return [];
  let q = sb.from("orders").select(SELECT).order("created_at", { ascending: false });
  if (params.statuses) q = q.in("status", params.statuses);
  if (params.sinceISO) q = q.gte("created_at", params.sinceISO);
  if (params.limit) q = q.limit(params.limit);
  const { data, error } = await q;
  if (error) {
    console.error("fetchOrders", error);
    return [];
  }
  return (data ?? []) as AdminOrder[];
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<boolean> {
  if (!isSupabaseConfigured) {
    localUpdateStatus(id, status);
    return true;
  }
  const sb = getSupabaseBrowser();
  if (!sb) return false;
  const { error } = await sb.from("orders").update({ status }).eq("id", id);
  if (error) {
    console.error("updateOrderStatus", error);
    return false;
  }
  return true;
}

export async function updatePaymentStatus(
  id: string,
  payment_status: "pendiente" | "pagado",
): Promise<boolean> {
  if (!isSupabaseConfigured) {
    localUpdatePayment(id, payment_status);
    return true;
  }
  const sb = getSupabaseBrowser();
  if (!sb) return false;
  const { error } = await sb.from("orders").update({ payment_status }).eq("id", id);
  if (error) {
    console.error("updatePaymentStatus", error);
    return false;
  }
  return true;
}

/** Suscripción a cambios (realtime con Supabase, o evento local con localStorage). */
export function subscribeOrders(onChange: () => void): () => void {
  if (!isSupabaseConfigured) {
    return localSubscribe(onChange);
  }
  const sb = getSupabaseBrowser();
  if (!sb) return () => {};
  const channel = sb
    .channel("orders-realtime")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "orders" },
      () => onChange(),
    )
    .subscribe();
  return () => {
    sb.removeChannel(channel);
  };
}
