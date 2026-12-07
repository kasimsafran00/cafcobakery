"use client";

import { useLayoutEffect, useState } from "react";

/**
 * Desktop only (≥1024px wide): lays the page out on a virtual canvas at least
 * `width` × `height` (the Figma frame size), then scales it so the whole screen
 * fits the browser window with no scrolling. It uses CSS zoom rather than a
 * transform so text is re-rendered at the real size and stays sharp. Phones and
 * tablets keep the normal scrolling layout.
 */
export function FitViewport({
  width,
  height,
  className,
  children,
}: {
  width: number;
  height: number;
  className?: string;
  children: React.ReactNode;
}) {
  const [box, setBox] = useState<{ s: number; w: number; h: number } | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (vw < 1024) return setBox(null);
      const s = Math.min(vw / width, vh / height);
      setBox({ s, w: vw / s, h: vh / s });
    };
    measure();
    window.addEventListener("resize", measure);
    // The fitted page never scrolls, even if focus or the browser tries to.
    const root = document.documentElement;
    const prev = root.style.overflow;
    if (window.innerWidth >= 1024) root.style.overflow = "hidden";
    window.scrollTo(0, 0);
    return () => {
      window.removeEventListener("resize", measure);
      root.style.overflow = prev;
    };
  }, [width, height]);

  if (!box) return <>{children}</>;

  return (
    <div
      className={`fixed inset-0 overflow-hidden ${className ?? ""}`}
      onScroll={(e) => {
        e.currentTarget.scrollTop = 0;
        e.currentTarget.scrollLeft = 0;
      }}
    >
      <div style={{ width: box.w, height: box.h, zoom: box.s }} className="relative">
        {children}
      </div>
    </div>
  );
}
