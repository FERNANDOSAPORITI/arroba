import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Cliente de Supabase del lado del servidor con la clave anónima.
 * Se usa para crear pedidos del público vía la función place_order (RPC).
 * Devuelve null si Supabase no está configurado (el sitio sigue funcionando
 * con el flujo de WhatsApp sin persistir).
 */
export function getSupabasePublicServer(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return createClient(url, anonKey, { auth: { persistSession: false } });
}
