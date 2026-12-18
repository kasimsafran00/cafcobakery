"use client";

import { useCallback, useEffect, useState } from "react";
import { INVENTORY, type StockItem } from "./data";

/** Products the owner added on this device (demo: kept in the browser until there's a backend). */
const KEY = "cafco.inventory.added";
const EVT = "cafco-inventory";

function readAdded(): StockItem[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

/** Short code for the product tile, e.g. "Milk Bread" → "MB". */
export const codeFor = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("")
    .padEnd(2, name[1]?.toUpperCase() ?? "X");

export function nextSku(name: string, all: StockItem[]) {
  const prefix = (name.replace(/[^A-Za-z]/g, "").slice(0, 2) || "PR").toUpperCase();
  let n = 100 + all.length;
  while (all.some((i) => i.sku === `${prefix}-${n}`)) n++;
  return `${prefix}-${n}`;
}

export function useInventory() {
  const [added, setAdded] = useState<StockItem[]>([]);
  useEffect(() => {
    const read = () => setAdded(readAdded());
    read();
    window.addEventListener(EVT, read);
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener(EVT, read);
      window.removeEventListener("storage", read);
    };
  }, []);
  const add = useCallback((item: StockItem) => {
    localStorage.setItem(KEY, JSON.stringify([item, ...readAdded()]));
    window.dispatchEvent(new Event(EVT));
  }, []);
  return { items: [...added, ...INVENTORY], added, add };
}
