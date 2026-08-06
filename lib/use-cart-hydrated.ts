"use client";

import { useEffect, useState } from "react";
import { useCartStore } from "./cart-store";

/**
 * Devuelve true una vez que el carrito persistido se rehidrató desde
 * localStorage. Sirve para evitar mismatches de hidratación al mostrar
 * contadores/totales del carrito.
 */
export function useCartHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    if (useCartStore.persist.hasHydrated()) setHydrated(true);
    const unsub = useCartStore.persist.onFinishHydration(() => setHydrated(true));
    return unsub;
  }, []);
  return hydrated;
}
