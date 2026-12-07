"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

const NUM = /\d[\d,]*(?:\.\d+)?/g;
const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

function format(raw: string, v: number) {
  const dec = raw.includes(".") ? raw.split(".")[1].length : 0;
  const fixed = v.toFixed(dec);
  if (!raw.includes(",")) return fixed;
  const [int, frac] = fixed.split(".");
  // Keep the Indian grouping the data uses (1,24,500) when the source has it.
  const indian = /^\d{1,2}(,\d\d)+,\d{3}$/.test(raw.split(".")[0]);
  const grouped = Number(int).toLocaleString(indian ? "en-IN" : "en-US");
  return frac ? `${grouped}.${frac}` : grouped;
}

/** Counts every number inside `text` up from zero (₹1,24,500 → ₹0 … ₹1,24,500). */
export function CountUp({ text, duration = 900, className }: { text: string; duration?: number; className?: string }) {
  const [shown, setShown] = useState(text);
  const raf = useRef(0);
  useIso(() => {
    const parts = text.match(NUM);
    if (!parts || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(text);
      return;
    }
    const targets = parts.map((p) => Number(p.replace(/,/g, "")));
    const start = performance.now();
    const step = (now: number) => {
      const u = Math.min(1, (now - start) / duration);
      const e = 1 - Math.pow(1 - u, 3);
      let i = 0;
      setShown(text.replace(NUM, (raw) => format(raw, targets[i++] * e)));
      if (u < 1) raf.current = requestAnimationFrame(step);
    };
    step(start);
    return () => cancelAnimationFrame(raf.current);
  }, [text, duration]);
  return (
    <span className={className} aria-label={text}>
      <span aria-hidden>{shown}</span>
    </span>
  );
}
