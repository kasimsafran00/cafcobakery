"use client";

import { useLayoutEffect, useState } from "react";

/**
 * Desktop only (≥1024px wide): lays the page out on a virtual canvas at least
 * `width` × `height` (the Figma frame size), then scales it so the whole screen
 * fits the browser window with no scrolling. Phones and tablets keep the
 * normal scrolling layout.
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
    return () => window.removeEventListener("resize", measure);
  }, [width, height]);

  if (!box) return <>{children}</>;

  return (
    <div className={`fixed inset-0 overflow-hidden ${className ?? ""}`}>
      <div
        style={{ width: box.w, height: box.h, transform: `scale(${box.s})`, transformOrigin: "0 0" }}
        className="relative"
      >
        {children}
      </div>
    </div>
  );
}
