"use client";

import { useCallback, useSyncExternalStore } from "react";

// The guest's cart, kept in this browser only (localStorage) so it survives a
// dropped connection or a reload. One cart per event; it can hold items from
// several vendors.

export type CartLine = {
  menuItemId: string;
  vendorId: string;
  vendorName: string;
  name: string;
  priceCents: number;
  quantity: number;
};

export const MAX_QUANTITY = 20;

const EMPTY: CartLine[] = [];
const cache = new Map<string, CartLine[]>();
const listeners = new Set<() => void>();

function read(key: string): CartLine[] {
  let lines = cache.get(key);
  if (!lines) {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) ?? "[]");
      lines = Array.isArray(parsed) ? parsed : EMPTY;
    } catch {
      lines = EMPTY;
    }
    cache.set(key, lines);
  }
  return lines;
}

function write(key: string, lines: CartLine[]) {
  cache.set(key, lines);
  try {
    localStorage.setItem(key, JSON.stringify(lines));
  } catch {
    // Private browsing or full storage: the cart still works until reload.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useCart(eventSlug: string) {
  const key = `supper-bell:cart:${eventSlug}`;
  const lines = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => EMPTY,
  );

  const setQuantity = useCallback(
    (item: Omit<CartLine, "quantity">, quantity: number) => {
      const current = read(key);
      const others = current.filter((l) => l.menuItemId !== item.menuItemId);
      const q = Math.max(0, Math.min(MAX_QUANTITY, quantity));
      if (q === 0) return write(key, others);
      const existing = current.find((l) => l.menuItemId === item.menuItemId);
      write(
        key,
        existing
          ? current.map((l) =>
              l.menuItemId === item.menuItemId ? { ...l, quantity: q } : l,
            )
          : [...current, { ...item, quantity: q }],
      );
    },
    [key],
  );

  const clear = useCallback(() => write(key, EMPTY), [key]);

  const count = lines.reduce((sum, l) => sum + l.quantity, 0);
  const totalCents = lines.reduce((sum, l) => sum + l.quantity * l.priceCents, 0);

  return { lines, setQuantity, clear, count, totalCents };
}
