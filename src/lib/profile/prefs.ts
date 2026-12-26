"use client";

import { useCallback, useEffect, useState } from "react";
import { ALERTS } from "@/lib/demo/app";

/** Small settings kept on this device (demo: no backend yet), shared by Profile, Settings and Notifications. */
export type Prefs = { phone: string; email: string; language: string; dayStart: string; dates: string; week: string; codeOnPhone: boolean; alerts: Record<string, boolean>; read: string[] };
const DEFAULTS: Prefs = {
  phone: "+91 98470 10203",
  email: "ameen@cafco.in",
  language: "English",
  dayStart: "5:00 AM",
  dates: "24 Dec 2026",
  week: "Monday",
  codeOnPhone: true,
  alerts: Object.fromEntries(ALERTS.map((a) => [a.id, a.on])),
  read: [],
};
const KEY = "cafco.prefs";
const EVT = "cafco-prefs";

function load(): Prefs {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return { ...DEFAULTS, ...v, alerts: { ...DEFAULTS.alerts, ...v.alerts } };
  } catch {
    return DEFAULTS;
  }
}
export function usePrefs() {
  const [prefs, setPrefs] = useState(DEFAULTS);
  useEffect(() => {
    const read = () => setPrefs(load());
    read();
    window.addEventListener(EVT, read);
    return () => window.removeEventListener(EVT, read);
  }, []);
  const set = useCallback((p: Partial<Prefs>) => {
    localStorage.setItem(KEY, JSON.stringify({ ...load(), ...p }));
    window.dispatchEvent(new Event(EVT));
  }, []);
  return { prefs, set };
}
