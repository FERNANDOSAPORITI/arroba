"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

/** Modificadores elegidos, listos para mostrar en el carrito y el mensaje de WhatsApp. */
export type CartLineModifier = {
  groupName: string;
  optionNames: string[];
};

export type CartLine = {
  /** Clave única por producto + combinación de modificadores. */
  key: string;
  productId: string;
  slug: string;
  name: string;
  image?: string;
  /** Precio por unidad ya con los deltas de los modificadores incluidos. */
  unitPrice: number;
  qty: number;
  unitLabel?: string;
  modifiers?: CartLineModifier[];
  notes?: string;
};

type CartState = {
  lines: CartLine[];
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
  /** Agrega una línea; si ya existe la misma combinación, suma la cantidad. */
  addLine: (line: Omit<CartLine, "qty">, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  inc: (key: string) => void;
  dec: (key: string) => void;
  remove: (key: string) => void;
  clear: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      isOpen: false,
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
      toggle: () => set((s) => ({ isOpen: !s.isOpen })),

      addLine: (line, qty = 1) =>
        set((s) => {
          const existing = s.lines.find((l) => l.key === line.key);
          if (existing) {
            return {
              lines: s.lines.map((l) =>
                l.key === line.key ? { ...l, qty: l.qty + qty } : l,
              ),
              isOpen: true,
            };
          }
          return { lines: [...s.lines, { ...line, qty }], isOpen: true };
        }),

      setQty: (key, qty) =>
        set((s) => ({
          lines: s.lines
            .map((l) => (l.key === key ? { ...l, qty } : l))
            .filter((l) => l.qty > 0),
        })),

      inc: (key) =>
        set((s) => ({
          lines: s.lines.map((l) => (l.key === key ? { ...l, qty: l.qty + 1 } : l)),
        })),

      dec: (key) =>
        set((s) => ({
          lines: s.lines
            .map((l) => (l.key === key ? { ...l, qty: l.qty - 1 } : l))
            .filter((l) => l.qty > 0),
        })),

      remove: (key) => set((s) => ({ lines: s.lines.filter((l) => l.key !== key) })),
      clear: () => set({ lines: [] }),
    }),
    {
      name: "arroba-cart",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ lines: s.lines }),
    },
  ),
);

/* --------- Selectores derivados (evitan recalcular en cada render) --------- */

export const selectCount = (s: CartState) =>
  s.lines.reduce((acc, l) => acc + l.qty, 0);

export const selectSubtotal = (s: CartState) =>
  s.lines.reduce((acc, l) => acc + l.unitPrice * l.qty, 0);
