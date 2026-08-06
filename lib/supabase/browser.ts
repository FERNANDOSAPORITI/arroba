"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** True si las variables de entorno de Supabase están configuradas. */
export const isSupabaseConfigured = Boolean(url && anonKey);

let cached: SupabaseClient | null = null;

/**
 * Lock "no-op": evita que la verificación de sesión se cuelgue cuando el
 * navegador no tiene Web Locks disponible (p. ej. al entrar por http/IP desde
 * el teléfono, que no es "contexto seguro"). Para un único usuario admin es seguro.
 */
async function noOpLock<R>(_name: string, _acquireTimeout: number, fn: () => Promise<R>): Promise<R> {
  return fn();
}

/** Cliente de Supabase para el navegador. Devuelve null si no está configurado. */
export function getSupabaseBrowser(): SupabaseClient | null {
  if (!url || !anonKey) return null;
  if (!cached) {
    try {
      cached = createBrowserClient(url, anonKey, {
        auth: { lock: noOpLock },
      });
    } catch (e) {
      console.error("getSupabaseBrowser", e);
      return null;
    }
  }
  return cached;
}
