"use client";

import { useSyncExternalStore } from "react";
import { ORDERS, type Order, type OrderStatus } from "./app";

/* Which orders were approved, received or cancelled. Shared by every screen while the app
   is open, and back to the sample data after a refresh (demo: no backend yet). */
type Change = OrderStatus | "Cancelled";
let changes: Record<string, Change> = {};
const NONE: Record<string, Change> = {};
const watchers = new Set<() => void>();

export function setOrders(nos: string[], to: Change) {
  changes = { ...changes, ...Object.fromEntries(nos.map((n) => [n, to])) };
  watchers.forEach((w) => w());
}
const watch = (w: () => void) => {
  watchers.add(w);
  return () => {
    watchers.delete(w);
  };
};

/** Lists orders with their latest status, without the cancelled ones. */
export function useOrders() {
  const now = useSyncExternalStore(watch, () => changes, () => NONE);
  const apply = <T extends Order>(list: T[]) => list.flatMap((o): T[] => {
    const c = now[o.no];
    return !c ? [o] : c === "Cancelled" ? [] : [{ ...o, status: c }];
  });
  const orders = apply(ORDERS);
  const waiting = orders.filter((o) => o.status === "To approve");
  /** Needed your OK at first, and you gave it. */
  const approved = apply(ORDERS.filter((o) => o.status === "To approve")).filter((o) => o.status !== "To approve");
  return { orders, waiting, approved, apply };
}
export const total = (list: Order[]) => list.reduce((n, o) => n + o.amount, 0);
