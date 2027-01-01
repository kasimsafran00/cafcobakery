"use client";

import { useCallback, useEffect, useState } from "react";
import { ITEMS, slug, type Item } from "./app";

/** Items the owner added or edited on this device (demo: kept in the browser until there's a backend). */
const KEY = "cafco.items";
const EVT = "cafco-items";

function read(): Item[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((i) => i && i.id && i.name && Array.isArray(i.unit)) : [];
  } catch {
    return [];
  }
}

export function useInventory() {
  const [saved, setSaved] = useState<Item[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const load = () => setSaved(read());
    load();
    setReady(true);
    window.addEventListener(EVT, load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener(EVT, load);
      window.removeEventListener("storage", load);
    };
  }, []);
  /** Adds a new item, or replaces the one with the same id. */
  const save = useCallback((item: Item) => {
    localStorage.setItem(KEY, JSON.stringify([item, ...read().filter((i) => i.id !== item.id)]));
    window.dispatchEvent(new Event(EVT));
  }, []);
  const edited = ITEMS.map((i) => saved.find((s) => s.id === i.id) ?? i);
  const added = saved.filter((s) => !ITEMS.some((i) => i.id === s.id));
  return { items: [...added, ...edited], ready, save };
}

/** A free id for a new item: "butter-croissants", then "butter-croissants-2"… */
export function newItemId(name: string, all: Item[]) {
  const base = slug(name) || "item";
  let id = base, n = 2;
  while (all.some((i) => i.id === id)) id = `${base}-${n++}`;
  return id;
}
