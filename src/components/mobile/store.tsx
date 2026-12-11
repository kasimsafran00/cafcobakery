"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { CUSTOMERS, TODAY, type Customer } from "@/lib/mobile/data";

type Toast = { id: number; text: string };
export type Paid = { id: string; amount: number; method: string; when: string };
type Ctx = {
  customers: Customer[];
  today: typeof TODAY;
  paid: Paid[];
  recordPayment: (id: string, amount: number, billNos: string[], method?: string) => void;
  addBill: (customerId: string, amount: number) => string;
  toast: (text: string) => void;
  toasts: Toast[];
  menuOpen: boolean;
  setMenuOpen: (v: boolean) => void;
  newBillOpen: boolean;
  setNewBillOpen: (v: boolean) => void;
  reset: () => void;
};

const KEY = "cafco-mobile-v1";
const MobileCtx = createContext<Ctx | null>(null);

export function MobileProvider({ children }: { children: React.ReactNode }) {
  const [customers, setCustomers] = useState<Customer[]>(CUSTOMERS);
  const [today, setToday] = useState(TODAY);
  const [paid, setPaid] = useState<Paid[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [newBillOpen, setNewBillOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (Array.isArray(s.customers)) setCustomers(s.customers);
        if (s.today) setToday({ ...TODAY, ...s.today });
        if (Array.isArray(s.paid)) setPaid(s.paid);
      }
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify({ customers, today, paid }));
  }, [customers, today, paid, ready]);

  const toast = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  }, []);

  const recordPayment = useCallback((id: string, amount: number, billNos: string[], method = "Cash") => {
    const time = new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
    setPaid((p) => [{ id, amount, method, when: "Today, " + time }, ...p]);
    setCustomers((cs) =>
      cs.map((c) => {
        if (c.id !== id) return c;
        let left = amount;
        const order = [...c.bills].sort((a, b) => Number(billNos.includes(b.no)) - Number(billNos.includes(a.no)) || b.daysOld - a.daysOld);
        const paid = new Map<string, number>();
        for (const b of order) {
          if (left <= 0) break;
          const p = Math.min(left, b.amount);
          paid.set(b.no, p);
          left -= p;
        }
        const bills = c.bills.map((b) => ({ ...b, amount: b.amount - (paid.get(b.no) ?? 0) })).filter((b) => b.amount > 0);
        const when = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short" });
        return { ...c, bills, lastPaid: `₹${amount.toLocaleString("en-IN")} on ${when} by ${method}` };
      }),
    );
    setToday((t) => ({ ...t, collected: t.collected + amount, payments: (t.payments ?? 0) + 1 }));
  }, []);

  const addBill = useCallback((customerId: string, amount: number) => {
    const no = "CAF-2026-" + (1240 + Math.floor(Math.random() * 60));
    setCustomers((cs) => cs.map((c) => (c.id === customerId ? { ...c, bills: [...c.bills, { no, date: "Today", amount, daysOld: 0, dueInDays: 15 }] } : c)));
    setToday((t) => ({ ...t, sales: t.sales + amount, bills: t.bills + 1, orders: t.orders + 1 }));
    return no;
  }, []);

  const reset = useCallback(() => {
    setCustomers(CUSTOMERS);
    setToday(TODAY);
    setPaid([]);
  }, []);

  const value = useMemo(
    () => ({ customers, today, paid, recordPayment, addBill, toast, toasts, menuOpen, setMenuOpen, newBillOpen, setNewBillOpen, reset }),
    [customers, today, paid, recordPayment, addBill, toast, toasts, menuOpen, newBillOpen, reset],
  );
  return <MobileCtx.Provider value={value}>{children}</MobileCtx.Provider>;
}

export function useMobile() {
  const c = useContext(MobileCtx);
  if (!c) throw new Error("useMobile outside MobileProvider");
  return c;
}
