"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { DemoButton } from "@/components/landing/DemoButton";
import { cn } from "@/components/ui/cn";
import { Clay, reducedMotion, type ClayName } from "./motion";

type Tab = {
  id: string;
  label: string;
  /** left offset and width of the tab inside the pill bar, from the design */
  x: number;
  w: number;
  path: string;
  callouts: [Callout, Callout];
};
type Callout = { art: ClayName; title: string; sub: string; chip?: string };

export const FEATURE_TABS: Tab[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    x: 7,
    w: 124,
    path: "dashboard",
    callouts: [
      { art: "croissant", title: "Today · ₹48,250", sub: "12% more than yesterday", chip: "On track" },
      { art: "ticket", title: "3 dues to follow up", sub: "₹86,420 waiting from shops" },
    ],
  },
  {
    id: "inventory",
    label: "Inventory",
    x: 137,
    w: 113,
    path: "inventory",
    callouts: [
      { art: "crate", title: "Butter · 4 kg left", sub: "Below your reorder level", chip: "Reorder now" },
      { art: "ticket", title: "Reorder list ready", sub: "6 items · ₹18,400" },
    ],
  },
  {
    id: "sales",
    label: "Sales & billing",
    x: 256,
    w: 145,
    path: "sales",
    callouts: [
      { art: "ticket", title: "Bill #2041 · paid", sub: "Hotel Malabar · ₹6,480", chip: "UPI" },
      { art: "loaf", title: "214 bills this week", sub: "Printed or shared on WhatsApp" },
    ],
  },
  {
    id: "purchases",
    label: "Purchases",
    x: 407,
    w: 121,
    path: "purchases",
    callouts: [
      { art: "crate", title: "PO #318 arriving", sub: "Flour and sugar · today 4 PM", chip: "On the way" },
      { art: "wheat", title: "Suppliers to pay", sub: "₹1,24,000 due this week" },
    ],
  },
  {
    id: "delivery",
    label: "Delivery",
    x: 534,
    w: 104,
    path: "deliveries",
    callouts: [
      { art: "van", title: "Van 2 · 6 of 9 drops", sub: "Beach Road route", chip: "On route" },
      { art: "ticket", title: "₹3,200 collected", sub: "Cash at Café Mocha" },
    ],
  },
];

const BENEFITS = [
  { title: "Live stock", sub: "Every sale updates stock instantly." },
  { title: "Smart reorders", sub: "Suggested quantities from last month." },
  { title: "Works on phone", sub: "Owners, staff and drivers, anywhere." },
  { title: "Daily reports", sub: "Sales, dues and stock every morning." },
];

const ROTATE_MS = 6000;

export function Features() {
  const [tab, setTab] = useState(1);
  const [auto, setAuto] = useState(true);
  const [hover, setHover] = useState(false);
  const [inView, setInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  // Footer links ask for a tab with a "cafco:feature" event.
  useEffect(() => {
    const on = (e: Event) => {
      const i = FEATURE_TABS.findIndex((t) => t.id === (e as CustomEvent<string>).detail);
      if (i >= 0) {
        setTab(i);
        setAuto(false);
      }
    };
    window.addEventListener("cafco:feature", on);
    return () => window.removeEventListener("cafco:feature", on);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const playing = auto && inView && !hover && !reducedMotionSafe();
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => setTab((i) => (i + 1) % FEATURE_TABS.length), ROTATE_MS);
    return () => clearTimeout(t);
  }, [playing, tab]);

  const t = FEATURE_TABS[tab];

  return (
    <section id="features" ref={sectionRef} className="relative overflow-hidden px-5 pt-24 pb-20 lg:h-[1230px] lg:px-0 lg:pt-[110px] lg:pb-0">
      <Clay name="oven" w={138} h={125} rot={4} depth={0.18} className="absolute top-[360px] left-[1250px] hidden lg:block" />
      <Clay name="croissant" w={163} h={112} rot={-10} depth={0.25} delay={2} className="absolute top-[880px] left-[90px] z-20 hidden lg:block" />

      <div className="flex flex-col items-center text-center">
        <span data-reveal className="flex h-[35px] items-center gap-2 rounded-[20px] border border-[#ead9be] bg-white/80 pr-4 pl-3 text-[14px] font-semibold text-[#7a4b1e]">
          <span className="size-2 rounded-full bg-[#f5b829]" /> Features
        </span>
        <h2 data-reveal style={{ "--d": "0.08s" } as React.CSSProperties} className="mt-[13px] text-[36px] leading-[1.15] font-bold tracking-[-0.034em] text-[#22150e] lg:text-[56px] lg:leading-[68px] lg:tracking-[-1.9px]">
          Everything your bakery runs on,
          <br />
          in <span className="text-[#e09a0b]">one simple app.</span>
        </h2>

        {/* Tabs: a dark pill slides to the chosen module; it moves on its own until you pick one. */}
        <div
          data-reveal
          style={{ "--d": "0.16s" } as React.CSSProperties}
          role="tablist"
          aria-label="App modules"
          className="relative mt-9 flex max-w-full gap-1.5 overflow-x-auto rounded-[30px] border border-[#eadbc4] bg-white/85 p-1.5 shadow-[0_8px_24px_rgba(115,64,20,0.06)] lg:h-14 lg:w-[645px] lg:overflow-visible"
        >
          <span
            aria-hidden
            className="absolute top-1.5 hidden h-[42px] overflow-hidden rounded-[24px] bg-[#22150e] shadow-[0_6px_14px_rgba(34,21,14,0.25)] transition-[left,width] duration-500 ease-[cubic-bezier(0.3,0.7,0.3,1)] lg:block"
            style={{ left: t.x - 1, width: t.w }}
          >
            {playing && <span key={tab} className="fx-tab-timer absolute bottom-0 left-0 h-[3px] w-full bg-[#f5b829]" />}
          </span>
          {FEATURE_TABS.map((f, i) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={i === tab}
              onClick={() => {
                setTab(i);
                setAuto(false);
              }}
              className={cn(
                "relative z-10 shrink-0 rounded-[24px] px-[22px] py-3 text-[15px] leading-[18px] font-semibold whitespace-nowrap transition-colors duration-300 lg:h-[42px] lg:w-(--tw) lg:px-0 lg:py-0",
                i === tab ? "bg-[#22150e] text-[#fff7e8] lg:bg-transparent" : "text-[#6b5545] hover:text-[#22150e]",
              )}
              style={{ "--tw": `${f.w}px` } as React.CSSProperties}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Browser preview of the real app screen, tilting toward the pointer */}
      <div className="relative mx-auto mt-10 max-w-[1040px] lg:mt-[34px]" style={{ perspective: 1600 }}>
        <div
          data-reveal="zoom"
          style={{ "--d": "0.2s" } as React.CSSProperties}
        >
          <div
            ref={frameRef}
            onPointerEnter={() => setHover(true)}
            onPointerLeave={() => {
              setHover(false);
              if (frameRef.current) frameRef.current.style.transform = "";
            }}
            onPointerMove={(e) => {
              const el = frameRef.current;
              if (!el || e.pointerType !== "mouse" || reducedMotion()) return;
              const r = el.getBoundingClientRect();
              const x = (e.clientX - r.left) / r.width - 0.5;
              const y = (e.clientY - r.top) / r.height - 0.5;
              el.style.transform = `rotateX(${(-y * 3).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg)`;
            }}
            className="group relative overflow-hidden rounded-[24px] border border-[#eadbc4] bg-white shadow-[0_24px_60px_rgba(115,64,20,0.14)] transition-transform duration-500 ease-out lg:h-[600px]"
          >
            <div className="flex h-10 items-center gap-2 bg-[#f3e9da] px-4">
              <span className="size-3 rounded-full bg-[#f28b82]" />
              <span className="size-3 rounded-full bg-[#f5c451]" />
              <span className="size-3 rounded-full bg-[#8ccb7e]" />
              <span className="mx-auto rounded-full bg-white/60 px-4 py-1 text-[12px] font-medium text-[#8a7360]">
                app.cafco.in / <span key={t.path} className="fx-pop inline-block">{t.path}</span>
              </span>
            </div>
            <div className="relative aspect-[1440/1024] lg:aspect-auto lg:h-[560px]">
              {FEATURE_TABS.map((f, i) => (
                <Image
                  key={f.id}
                  src={`/site/preview/${f.path}.webp`}
                  alt={i === tab ? `CAFCO ${f.label} screen` : ""}
                  aria-hidden={i !== tab}
                  width={1040}
                  height={740}
                  sizes="(min-width: 1024px) 1040px, 100vw"
                  className={cn(
                    "absolute inset-x-0 top-0 h-auto w-full transition-[opacity,scale,filter] duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
                    i === tab ? "scale-100 opacity-100 blur-0" : "scale-[1.03] opacity-0 blur-[6px]",
                  )}
                />
              ))}
              <div className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-[#22150e]/45 via-transparent to-transparent pb-8 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100">
                <DemoButton className="fx-shine flex translate-y-3 items-center gap-2 rounded-[34px] bg-[#fac02e] px-6 py-3.5 text-[15px] font-bold text-[#22150e] shadow-[0_12px_24px_rgba(0,0,0,0.25)] transition-[translate] duration-300 group-hover:translate-y-0">
                  Open the live demo <span className="fx-arrow" aria-hidden>→</span>
                </DemoButton>
              </div>
            </div>
          </div>
        </div>

        {/* Floating callouts that change with the module */}
        <CalloutCard key={`a${tab}`} c={t.callouts[0]} className="-left-[130px] top-[140px]" delay={0} />
        <CalloutCard key={`b${tab}`} c={t.callouts[1]} className="-right-[140px] top-[440px]" delay={0.12} />
      </div>

      <ul className="mx-auto mt-14 grid max-w-[1248px] gap-8 sm:grid-cols-2 lg:mt-[88px] lg:grid-cols-4 lg:gap-0">
        {BENEFITS.map((b, i) => (
          <li key={b.title} data-reveal style={{ "--d": `${i * 0.08}s` } as React.CSSProperties} className="group flex gap-3.5 lg:w-[318px]">
            <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-[#fff0c7] text-[18px] font-bold text-[#9a6400] transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110">
              ✓
            </span>
            <span>
              <span className="block text-[18px] leading-[22px] font-bold text-[#22150e]">{b.title}</span>
              <span className="mt-1 block max-w-[230px] text-[14px] leading-[17px] text-[#6b5545]">{b.sub}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function reducedMotionSafe() {
  return typeof window !== "undefined" && reducedMotion();
}

function CalloutCard({ c, className, delay }: { c: Callout; className: string; delay: number }) {
  return (
    <div
      className={cn("fx-callout absolute z-20 hidden h-24 w-[290px] lg:block", className)}
      style={{ "--cd": `${delay}s` } as React.CSSProperties}
    >
      <div className="fx-float flex h-full items-center gap-3.5 rounded-[22px] border border-[#eadbc4] bg-white p-3.5 shadow-[0_16px_40px_rgba(115,64,20,0.16)]" style={{ "--fy": "-8px", "--fd": "5s", "--r1": "0deg" } as React.CSSProperties}>
        <span className="grid size-[68px] shrink-0 place-items-center rounded-[16px] bg-[#fbf3e6]">
          <Image src={`/site/clay/${c.art}.webp`} alt="" width={56} height={56} className="max-h-[52px] w-auto object-contain" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[16px] leading-[19px] font-bold text-[#22150e]">{c.title}</span>
          <span className="mt-1 block truncate text-[13px] leading-4 text-[#6b5545]">{c.sub}</span>
          {c.chip && <span className="mt-1.5 inline-block rounded-[10px] bg-[#f5b829] px-2.5 py-1 text-[11px] leading-[13px] font-bold text-[#22150e]">{c.chip}</span>}
        </span>
      </div>
    </div>
  );
}
