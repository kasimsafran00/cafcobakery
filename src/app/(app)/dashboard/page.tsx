"use client";

import Image from "next/image";
import { CountUp } from "@/components/ui/CountUp";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { cn } from "@/components/ui/cn";
import {
  DUES,
  DUES_SUMMARY,
  HERO,
  KPIS,
  LOW_STOCK_ALERTS,
  SALES_TREND,
  TOP_PRODUCTS,
  inr,
} from "@/lib/demo/data";

/**
 * Manager dashboard, built from kasim's final design (Figma 1048:4946).
 * On desktop the page fills the width beside the sidebar and fits the window
 * height (AppShell scales a 1440 x 1024 canvas), so nothing scrolls.
 */
export default function DashboardPage() {
  const [toast, setToast] = useState<string | null>(null);
  const say = (t: string) => {
    setToast(t);
    setTimeout(() => setToast(null), 2600);
  };
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const fmt = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  return (
    <div className="fx-stagger min-h-full w-full bg-[#f4f1ea] px-5 py-8 leading-[normal] sm:px-8 lg:pt-[42px] lg:pr-[42px] lg:pb-[17px] lg:pl-[31px]">
      {/* Header */}
      <header className="flex flex-wrap items-center gap-x-6 gap-y-4 lg:h-[60px] lg:flex-nowrap lg:gap-0">
        <div className="lg:w-[400px] lg:shrink-0">
          <h1 className="text-[26px] leading-[19.5px] font-bold text-[#14171c] lg:text-[30px]">Manager Dashboard</h1>
          <p className="mt-px text-[16px] leading-[39px] font-medium text-[#4a4f57] lg:text-[17px]">
            Overview of today&apos;s business operations
          </p>
        </div>
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            say("Search opens with the Sales & bills module");
          }}
          className="flex h-11 w-full items-center gap-2.5 rounded-[12px] border border-[#e0dbcf] px-[14px] sm:w-[400px] lg:ml-[32px] lg:shrink-0"
        >
          <Image src="/dashboard/search.svg" alt="" width={18} height={18} />
          <input
            aria-label="Search products, bills, customers"
            placeholder="Search products, bills, customers..."
            className="w-full bg-transparent text-[14px] font-normal text-[#424242] outline-none placeholder:text-[#424242]"
          />
        </form>
        <p className="text-[14px] leading-[16.9px] font-medium whitespace-pre text-[#1a1c21] lg:ml-auto">
          {`▣  ${fmt(monthStart)} – ${fmt(monthEnd)}`}
        </p>
        <button
          type="button"
          aria-label="Notifications"
          onClick={() => say("No new notifications")}
          className="grid size-9 place-items-center rounded-[12px] bg-white hover:bg-[#f7f7fa] lg:ml-4"
        >
          <Image src="/dashboard/bell.svg" alt="" width={20.091} height={24.486} />
        </button>
      </header>

      <HeroCard />

      <div className="fx-stagger mt-[13px] grid gap-[13px] lg:h-[260px] lg:grid-cols-[690fr_417fr]">
        <SalesTrend />
        <TopSelling />
      </div>
      <div className="fx-stagger mt-[13px] grid gap-[13px] lg:h-[266px] lg:grid-cols-[417fr_690fr]">
        <CustomerDues />
        <LowStock onOrder={(a) => say(`${a} added to your purchase list`)} />
      </div>

      {toast && (
        <div key={toast} role="status" className="fx-toast fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-[#22252a] px-4 py-2.5 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}

/* ───────── Hero card: kasim's original design, as in the final dashboard (Figma 1048:4946) ───────── */

function HeroCard() {
  const h = HERO.today;
  const pct = Math.min(100, Math.round((h.sales / h.target) * 100));
  return (
    <section className="mt-5 flex flex-col lg:mt-[13px] overflow-hidden rounded-[26px] border border-[#f0e0ba] bg-[#fffcf2] lg:h-[340px] lg:flex-row">
      <div className="flex min-w-0 flex-col items-start gap-[13px] rounded-[26px] bg-[#fffcf2] pt-[42px] pr-[32px] pb-[28px] pl-[36px] lg:flex-[506]">
        <p className="rounded-[20px] bg-[#333b40] px-3 py-[7px] text-[12px] font-bold whitespace-pre text-[#ffe4b4]">TODAY</p>
        <p className="text-[16px] font-medium text-[#292b2e]">{h.label}</p>
        <p className="text-[48px] leading-[normal] font-bold whitespace-nowrap text-[#292b2e] tabular-nums"><CountUp text={`₹ ${h.sales.toLocaleString("en-IN")}`} duration={1200} /></p>
        <p className="flex items-center rounded-[10px] bg-[#e8f7eb] px-3 py-2">
          <span className="text-[14px] font-bold text-[#1f8c5e]">{h.growth}</span>
          <span className="text-[14px] font-medium whitespace-pre text-[#4a4f57]">{`  ${h.vs}`}</span>
        </p>
        <p className="text-[14px] font-medium whitespace-pre text-[#292b2e]">{`${h.targetLabel}  ·  ${"₹" + h.target.toLocaleString("en-IN")}`}</p>
        <div className="h-[10px] w-full shrink-0 overflow-hidden rounded-[6px] bg-[#ede3c9]">
          <div className="fx-bar h-[10px] rounded-[6px] bg-[#fabf2e] transition-[width] duration-500" style={{ width: `${pct}%` }} />
        </div>
        <p className="text-[14px] font-bold whitespace-pre text-[#292b2e]">
          {`${pct}% achieved   ·   ${"₹" + Math.max(0, h.target - h.sales).toLocaleString("en-IN")} to go`}
        </p>
      </div>
      <div className="fx-stagger grid flex-1 grid-cols-1 gap-x-6 gap-y-5 rounded-[26px] bg-[#fff0cc] p-[21px] sm:grid-cols-2 lg:min-w-0 lg:flex-[614] lg:grid-rows-2">
        {KPIS.map((k) => (
          <div key={k.title} className="fx-wiggle-hover flex min-h-[139px] items-center rounded-[16px] bg-white px-[16.324px] py-3 font-kpi transition-[translate,filter] duration-300 hover:-translate-y-1 hover:drop-shadow-[0px_10px_14px_rgba(31,38,51,0.12)] lg:py-0 drop-shadow-[0px_3px_5px_rgba(31,38,51,0.07)]">
            <div className="flex w-full items-center justify-between gap-[30.607px]">
              <div className="flex min-w-0 flex-col gap-[10.202px]">
                <p className="text-[15px] font-medium whitespace-nowrap text-[#4a4f57]">{k.title}</p>
                <p className="text-[32.648px] leading-[normal] font-bold whitespace-nowrap text-[#04103b] tabular-nums"><CountUp text={k.value} /></p>
                <p className="text-[14px] font-medium text-[#4a4f57]">{k.sub}</p>
              </div>
              <div className="flex h-[102px] w-[79.579px] shrink-0 flex-col items-end justify-between">
                <Image src={k.icon} alt="" width={k.w} height={k.h} className="fx-wiggle" />
                <p className="flex items-center gap-[13.263px]">
                  <Image src="/dashboard/trend-up.svg" alt="" width={20.782} height={21.032} />
                  <span className="text-[15px] font-bold whitespace-nowrap " style={{ color: k.changeColor }}>{k.change}</span>
                </p>
                <Link href={k.href} className="text-right text-[14px] font-bold whitespace-nowrap text-[#141414] underline">
                  View Report
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ───────── Sales trend ───────── */

const Y_TICKS = [300000, 250000, 200000, 150000, 100000];
const Y_LABEL = ["₹3L", "₹2.5L", "₹2L", "₹1.5L", "₹1L"];
const W = 578;
const H = 130;
const yOf = (v: number) => 1 + ((300000 - v) / 200000) * 128;

function smoothPath(pts: [number, number][]) {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p2[0]} ${p2[1]}`;
  }
  return d;
}

function SalesTrend() {
  const [range, setRange] = useState<"last7" | "prev7">("last7");
  const [active, setActive] = useState(3);
  const box = useRef<HTMLDivElement>(null);
  const values = SALES_TREND[range];

  const { days, xs, line, area } = useMemo(() => {
    const end = new Date();
    if (range === "prev7") end.setDate(end.getDate() - 7);
    const days = values.map((_, i) => {
      const d = new Date(end);
      d.setDate(end.getDate() - (values.length - 1 - i));
      return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    });
    const xs = values.map((_, i) => 24 + (i * (W - 48)) / (values.length - 1));
    const pts = values.map((v, i) => [xs[i], yOf(Math.max(100000, v))] as [number, number]);
    const ext: [number, number][] = [[0, pts[0][1] + 10], ...pts, [W, pts[pts.length - 1][1] - 6]];
    const line = smoothPath(ext);
    return { days, xs, line, area: `${line} L${W} ${H} L0 ${H} Z` };
  }, [range, values]);

  const pick = (clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    const x = ((clientX - r.left) / r.width) * W;
    let best = 0;
    xs.forEach((px, i) => {
      if (Math.abs(px - x) < Math.abs(xs[best] - x)) best = i;
    });
    setActive(best);
  };

  const ax = (xs[active] / W) * 100;
  const ay = yOf(Math.max(100000, values[active]));

  return (
    <section className="relative flex flex-col overflow-hidden rounded-[18px] border border-[#ffe5a5] bg-[#fffcf2] px-[23px] pt-[17px] pb-3">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-[22px] font-bold text-[#171a1f]">Sales Trend</h2>
          <p className="mt-1 text-[14px] font-medium text-[#4a4f57]">Daily sales for this period</p>
        </div>
        <label className="relative mt-0.5 flex h-[34px] w-[112px] items-center rounded-[10px] border border-[#cfe5d5] bg-white pl-[13px] text-[13px] font-bold text-[#171a1f]">
          <select
            aria-label="Period"
            value={range}
            onChange={(e) => {
              setRange(e.target.value as "last7" | "prev7");
              setActive(3);
            }}
            className="w-full cursor-pointer appearance-none bg-transparent pr-5 outline-none"
          >
            <option value="last7">Last 7 Days</option>
            <option value="prev7">Previous 7 Days</option>
          </select>
          <span aria-hidden className="pointer-events-none absolute right-[14px] text-[11px] text-[#171a1f]">
            ▾
          </span>
        </label>
      </div>

      <div className="relative mt-[26px] h-[150px] lg:h-auto lg:flex-1">
        {/* Y axis and grid */}
        <div className="absolute inset-y-0 left-0 w-[50px]">
          {Y_LABEL.map((l, i) => (
            <span key={l} className="absolute text-[11px] font-normal text-[#4a4f57]" style={{ top: `${(i * 32) - 5}px` }}>
              {l}
            </span>
          ))}
        </div>
        <div className="absolute top-px right-[16px] left-[50px] h-[130px]">
          {Y_TICKS.map((t, i) => (
            <span key={t} className="absolute inset-x-0 h-px bg-[#d3e6d8]" style={{ top: i * 32 }} />
          ))}
          <div
            ref={box}
            className="absolute inset-0 cursor-crosshair"
            onMouseMove={(e) => pick(e.clientX)}
            onClick={(e) => pick(e.clientX)}
          >
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
              <defs>
                <linearGradient id="trend-fill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#fac02e" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#fac02e" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <path key={`a${area}`} className="fx-fade" d={area} fill="url(#trend-fill)" />
              <path key={`l${line}`} className="fx-draw" pathLength={1} d={line} fill="none" stroke="#f5b51b" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            </svg>
            {/* Active point */}
            <span
              className="pointer-events-none absolute inset-y-0 border-l border-dashed border-[#d8d8d8]"
              style={{ left: `${ax}%` }}
            />
            <span
              className="pointer-events-none absolute size-[14px] -translate-1/2 rounded-full border-2 border-white bg-[#f5b51b] shadow-[0_1px_4px_rgba(0,0,0,0.15)]"
              style={{ left: `${ax}%`, top: ay }}
            />
            <span
              className={cn(
                "pointer-events-none absolute rounded-[8px] border border-[#e5e5e5] bg-white px-3 py-1.5 text-[17px] font-semibold whitespace-nowrap text-[#303030] shadow-[0_2px_8px_rgba(0,0,0,0.06)]",
                ax > 70 ? "-translate-x-[calc(100%+18px)]" : "translate-x-[18px]",
              )}
              style={{ left: `${ax}%`, top: Math.max(0, ay - 18) }}
            >
              {inr(values[active])}
            </span>
          </div>
          {/* X axis */}
          <div className="absolute inset-x-0 top-[136px]">
            {days.map((d, i) => (
              <span
                key={d}
                className={cn(
                  "absolute -translate-x-1/2 text-[11px] font-normal whitespace-nowrap",
                  i === active ? "text-[#171a1f]" : "text-[#4a4f57]",
                )}
                style={{ left: `${(xs[i] / W) * 100}%` }}
              >
                {d}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────── Top selling products ───────── */

function TopSelling() {
  return (
    <section className="flex flex-col justify-center gap-[15px] rounded-[18px] border border-[#fff3cf] bg-white px-[26px] py-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-[22px] font-bold text-[#171a1f]">Top Selling Products</h2>
          <p className="mt-1 text-[14px] font-medium text-[#4a4f57]">Best-performing items by quantity sold</p>
        </div>
        <Link href="/reports" className="self-end pb-1 text-[13px] font-bold whitespace-nowrap text-[#171a1f] underline lg:self-center">
          View Report
        </Link>
      </div>
      <ul className="flex flex-col gap-[7px]">
        {TOP_PRODUCTS.map((p, i) => (
          <li
            key={p.name}
            className={cn(
              "flex items-center justify-between gap-3",
              i < TOP_PRODUCTS.length - 1 && "border-b border-[#d7d7d7] pb-1.5",
            )}
          >
            <span className="flex min-w-0 flex-1 items-center gap-2">
              <span className="grid h-[42px] w-[54px] shrink-0 place-items-center rounded-[10px] bg-[#faf7f0] text-[20px]" aria-hidden>
                {p.emoji}
              </span>
              <span className="truncate text-[14px] font-bold text-[#171a1f]">{p.name}</span>
            </span>
            <span className="shrink-0 text-[14px] font-semibold whitespace-nowrap text-[#171a1f]">{p.qty}</span>
            <span className="grid h-[26px] w-[84px] shrink-0 place-items-center rounded-[13px] bg-[#e5f7e8] text-[12px] font-bold text-[#1a8547]">
              ↑ {p.change}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ───────── Customer dues ───────── */

function CustomerDues() {
  return (
    <section className="flex flex-col gap-[14px] rounded-[22px] border border-[#fff9ed] bg-white px-[18px] py-[10px] pt-3">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-[22px] font-bold text-[#1a1c21]">Customer Dues</h2>
          <p className="mt-1 text-[14px] font-medium text-[#4a4f57]">
            {inr(DUES_SUMMARY.outstanding)} outstanding · {inr(DUES_SUMMARY.overdue)} overdue
          </p>
        </div>
        <Link href="/collections" className="text-[13px] font-bold whitespace-nowrap text-[#1a1c21] underline">
          View Dues
        </Link>
      </div>
      <ul className="flex flex-col gap-[10px]">
        {DUES.map((d, i) => (
          <li
            key={d.bill}
            className={cn(
              "grid grid-cols-[100px_minmax(0,1fr)_auto_92px] items-center gap-x-3 gap-y-[6px]",
              i < DUES.length - 1 ? "border-b border-[#c7c7c7] pb-[10px]" : "pb-0",
            )}
          >
            <span className="text-[13px] font-bold text-[#1a1c21]">{d.bill}</span>
            <span className="truncate text-[13px] font-bold text-[#1a1c21]">{d.customer}</span>
            <span
              className={cn(
                "row-span-2 grid h-[26px] place-items-center rounded-[13px] px-2.5 text-[12px] font-bold",
                d.status === "OVERDUE" ? "bg-[#ffedc9] text-[#9e6105]" : "bg-[#e5f7e8] text-[#1f8547]",
              )}
            >
              {d.status}
            </span>
            <span className="row-span-2 text-right text-[13px] font-bold text-[#1a1c21]">{inr(d.amount)}</span>
            <span className="col-span-2 text-[11px] font-normal text-[#4a4f57]">{d.note}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ───────── Low stock alerts ───────── */

function LowStock({ onOrder }: { onOrder: (action: string) => void }) {
  return (
    <section className="flex flex-col justify-center gap-[14px] overflow-hidden rounded-[22px] border border-[#ffd966]/90 bg-[#fffcf2] py-6 pr-6 pl-7">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-4 px-3">
          <div>
            <h2 className="text-[22px] font-bold text-[#1a1c21]">Low Stock Alerts</h2>
            <p className="mt-1 text-[14px] font-medium text-[#4a4f57]">Reorder before stock runs out</p>
          </div>
          <Link href="/inventory" className="text-[13px] font-bold whitespace-nowrap text-[#1a1c21] underline">
            Reorder Stock
          </Link>
        </div>
        <div className="grid h-[30px] grid-cols-[minmax(0,1fr)_minmax(0,0.6fr)_122px] items-center gap-x-4 rounded-[5px] bg-[#f7f7fa] pr-0.5 pl-3 text-[13px] font-bold text-[#1a1c21] ">
          <span>Ingredient</span>
          <span>On hand / Reorder</span>
          <span className="text-right whitespace-nowrap">Suggested action</span>
        </div>
      </div>
      <ul className="flex flex-col gap-4">
        {LOW_STOCK_ALERTS.map((r, i) => (
          <li
            key={r.name}
            className={cn(
              "grid grid-cols-[minmax(0,1fr)_minmax(0,0.6fr)_122px] items-center gap-x-4 pl-0 text-[14px] font-bold text-[#1a1c21] ",
              i < LOW_STOCK_ALERTS.length - 1 && "border-b border-[rgba(190,190,190,0.25)] pb-1",
            )}
          >
            <span className="truncate">{r.name}</span>
            <span className="pl-3">{r.onHand}</span>
            <button
              type="button"
              onClick={() => onOrder(r.action)}
              className={cn(
                "h-7 rounded-[14px] text-[12px] font-bold text-[#c71f1a] hover:brightness-95",
                i === LOW_STOCK_ALERTS.length - 1 ? "bg-[#fce0de]" : "bg-[#ffe5e5]",
              )}
            >
              {r.action}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
