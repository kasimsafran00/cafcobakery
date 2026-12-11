"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/components/ui/cn";

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;
export const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Desktop: lays the page out on the 1440px design canvas and zooms it to the
 * window width, so it matches the Figma frame at any size. Phones and tablets
 * get the responsive layout instead.
 */
export function ScaleToWidth({ width = 1440, children, className }: { width?: number; children: React.ReactNode; className?: string }) {
  const [zoom, setZoom] = useState<number | null>(null);
  useIso(() => {
    const fit = () => {
      const w = document.documentElement.clientWidth;
      setZoom(w >= 1024 ? w / width : null);
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [width]);
  return (
    <div className={cn("lg:mx-auto lg:w-[1440px]", className)} style={zoom ? ({ width, zoom, "--site-zoom": zoom } as React.CSSProperties) : undefined}>
      {children}
    </div>
  );
}

/** Adds .is-in to every [data-reveal] element under `root` once it scrolls into view. */
export function useReveal(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const items = Array.from(el.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (reducedMotion() || !("IntersectionObserver" in window)) {
      items.forEach((i) => i.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    items.forEach((i) => io.observe(i));
    return () => io.disconnect();
  }, [root]);
}

/** Moves an element a little with the page as it scrolls (depth 0.1 = slow, 0.3 = fast). */
function useParallax(ref: React.RefObject<HTMLElement | null>, depth: number) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !depth || reducedMotion()) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      // Only drift while near the screen, and never more than a few dozen px.
      const mid = Math.max(-700, Math.min(700, r.top - parseFloat(el.style.translate.split(" ")[1] || "0") + r.height / 2 - window.innerHeight / 2));
      el.style.translate = `0 ${(-mid * depth * 0.5).toFixed(1)}px`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [ref, depth]);
}

export type ClayName =
  | "croissant" | "donut" | "cake" | "bun" | "loaf" | "baguette" | "wheat" | "ticket" | "crate" | "oven" | "van" | "cloud";

/** A clay bakery prop that bobs gently and drifts with the scroll. */
export function Clay({
  name,
  w,
  h,
  rot = 0,
  depth = 0.12,
  float = 12,
  speed = 6,
  delay = 0,
  className,
  style,
}: {
  name: ClayName;
  w: number;
  h: number;
  rot?: number;
  depth?: number;
  float?: number;
  speed?: number;
  delay?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  useParallax(ref, depth);
  return (
    <span ref={ref} aria-hidden className={cn("pointer-events-none block", className)} style={{ width: w, height: h, ...style }}>
      <Image
        src={`/site/clay/${name}.webp`}
        alt=""
        width={w}
        height={h}
        className="fx-float size-full object-contain drop-shadow-[0_18px_22px_rgba(115,64,20,0.16)]"
        style={
          {
            "--r0": `${rot}deg`,
            "--r1": `${rot + 4}deg`,
            "--fy": `${-float}px`,
            "--fd": `${speed}s`,
            "--fdl": `${-delay}s`,
          } as React.CSSProperties
        }
      />
    </span>
  );
}

/** Pulls its child toward the pointer a little, like a magnet. */
export function Magnetic({ children, strength = 0.22, className }: { children: React.ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  return (
    <span
      ref={ref}
      className={cn("inline-flex transition-[translate] duration-300 ease-out", className)}
      onPointerMove={(e) => {
        const el = ref.current;
        if (!el || e.pointerType !== "mouse" || reducedMotion()) return;
        const r = el.getBoundingClientRect();
        const z = r.width / el.offsetWidth || 1;
        el.style.translate = `${((e.clientX - r.left - r.width / 2) * strength) / z}px ${((e.clientY - r.top - r.height / 2) * strength) / z}px`;
      }}
      onPointerLeave={() => {
        if (ref.current) ref.current.style.translate = "0 0";
      }}
    >
      {children}
    </span>
  );
}

/** Tilts a card toward the pointer in 3D. */
export function Tilt({ children, max = 6, className }: { children: React.ReactNode; max?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      className={cn("transition-transform duration-300 ease-out will-change-transform", className)}
      onPointerMove={(e) => {
        const el = ref.current;
        if (!el || e.pointerType !== "mouse" || reducedMotion()) return;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(1000px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg) translateY(-6px)`;
      }}
      onPointerLeave={() => {
        if (ref.current) ref.current.style.transform = "";
      }}
    >
      {children}
    </div>
  );
}

/** Smoothly scrolls to a section of the homepage. */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" });
  history.replaceState(null, "", id === "home" ? "/" : `#${id}`);
}
