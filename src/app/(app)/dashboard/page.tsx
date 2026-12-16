"use client";

import Image from "next/image";
import { CountUp } from "@/components/ui/CountUp";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { cn } from "@/components/ui/cn";
import { DateRange } from "@/components/app/flow";
import { Bell } from "@/components/app/kit";
import { Icon } from "@/components/app/icons";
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

  return (
    <div className="min-h-full w-full bg-[#22252a] leading-[normal] lg:flex lg:h-full lg:flex-col">
      {/* Dark top bar, continuous with the sidebar (Quantro reference) */}
      <header className="flex flex-wrap items-center gap-3 px-5 py-3 sm:px-8 lg:h-[64px] lg:flex-nowrap lg:py-0 lg:pr-[30px] lg:pl-[8px]">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            say("Search opens with the Sales & bills module");
          }}
          className="flex h-[42px] w-full items-center gap-2.5 rounded-full border border-[#3a3e45] bg-[#2c3036] pr-1.5 pl-4 sm:w-[420px]"
        >
          <Image src="/dashboard/search.svg" alt="" width={16} height={16} className="opacity-70 invert" />
          <input
            aria-label="Search products, bills, customers"
            placeholder="Search products, bills, customers..."
            className="min-w-0 flex-1 bg-transparent text-[14px] text-white outline-none placeholder:text-white/50"
            style={{ outline: "none" }}
          />
          <span className="grid size-[30px] place-items-center rounded-full bg-[#3a3e45] text-white/80" aria-hidden>
            <Icon name="filter" className="size-4" />
          </span>
        </form>
        <span className="lg:ml-auto [&>button]:rounded-full [&>button]:border [&>button]:border-[#3a3e45] [&>button]:bg-[#2c3036] [&>button]:!px-4 [&>button]:!py-2.5 [&>button]:!gap-2 [&_svg]:text-[#fac02e] [&_svg:last-child]:!text-white [&>button]:!text-[13px] [&>button]:!text-white [&>button:hover]:!bg-[#353a41]">
          <DateRange />
        </span>
        <span className="[&>a]:!size-[40px] [&>a]:!rounded-full [&>a]:!border [&>a]:!border-[#3a3e45] [&>a]:!bg-[#2c3036] [&_img]:[filter:brightness(0)_invert(1)] relative after:pointer-events-none after:absolute after:top-[9px] after:right-[10px] after:size-[8px] after:rounded-full after:bg-[#fac02e] [&>a:hover]:!bg-[#353a41]">
          <Bell />
        </span>
      </header>

      {/* Light panel with the page */}
      <div className="fx-stagger flex-1 bg-[#f5f3ef] px-5 py-6 sm:px-8 lg:mr-[12px] lg:mb-[12px] lg:rounded-[28px] lg:pt-[18px] lg:pr-[24px] lg:pb-[14px] lg:pl-[24px]">
        <div className="flex flex-wrap items-end justify-between gap-3 lg:h-[48px]">
          <div>
            <h1 className="text-[26px] leading-none font-bold text-[#14171c] lg:text-[28px]">Manager Dashboard</h1>
            <p className="mt-1.5 text-[15px] font-medium text-[#4a4f57]">Overview of today&apos;s business operations</p>
          </div>
          <Link href="/sales/new" className="flex items-center gap-2 rounded-full bg-[#22252a] py-2.5 pr-4 pl-3.5 text-[13.5px] font-semibold text-white hover:bg-[#33373d]">
            <span className="grid size-5 place-items-center rounded-full bg-[#fac02e] text-[#171a1f]">
              <Icon name="plus" className="size-3.5" />
            </span>
            New bill
          </Link>
        </div>

      <HeroCard />

      <div className="fx-stagger mt-[12px] grid gap-[12px] lg:h-[244px] lg:grid-cols-[690fr_417fr]">
        <SalesTrend />
        <TopSelling />
      </div>
      <div className="fx-stagger mt-[12px] grid gap-[12px] lg:h-[248px] lg:grid-cols-[417fr_690fr]">
        <CustomerDues />
        <LowStock onOrder={(a) => say(`${a} added to your purchase list`)} />
      </div>
      </div>

      {toast && (
        <div key={toast} role="status" className="fx-toast fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-[#22252a] px-4 py-2.5 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}

/* ───────── Hero card: today's sales + four KPI tiles, each with its own little visual ───────── */

const HOURS = [
  { h: "6a", v: 42 },
  { h: "7a", v: 68 },
  { h: "8a", v: 55 },
  { h: "9a", v: 80 },
  { h: "10a", v: 61 },
  { h: "11a", v: 47 },
  { h: "12p", v: 73 },
  { h: "1p", v: 30 },
];

function HeroCard() {
  const h = HERO.today;
  const pct = Math.min(100, Math.round((h.sales / h.target) * 100));
  const filled = Math.round(pct / 10);
  return (
    <section className="mt-5 flex flex-col overflow-hidden rounded-[26px] border border-[#ece8e0] bg-white lg:mt-[12px] lg:h-[324px] lg:flex-row">
      <div className="relative flex min-w-0 flex-col items-start rounded-[26px] bg-[linear-gradient(143deg,#ffe18c_0%,#fff7e3_100%)] pt-[30px] pr-[28px] pb-[26px] pl-[34px] lg:flex-[506]">
        <div className="flex w-full items-center justify-between">
          <p className="flex items-center gap-2 rounded-[20px] bg-[#333b40] px-3 py-[7px] text-[12px] font-bold text-[#ffe4b4]">
            <span className="relative flex size-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-[#7be0a6] opacity-70" />
              <span className="relative size-2 rounded-full bg-[#4ed08a]" />
            </span>
            TODAY · LIVE
          </p>
          <p className="rounded-[20px] bg-white/70 px-3 py-[6px] text-[12px] font-semibold text-[#4a4f57]">Busiest hour 9 AM</p>
        </div>
        <p className="mt-4 text-[16px] font-medium text-[#292b2e]">{h.label}</p>
        <div className="flex w-full items-end justify-between gap-4">
          <div>
            <p className="text-[46px] leading-[1.1] font-bold whitespace-nowrap text-[#292b2e] tabular-nums">
              <CountUp text={`₹${h.sales.toLocaleString("en-IN")}`} duration={1200} />
            </p>
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-[10px] bg-[#e8f7eb] px-2.5 py-1.5 text-[13px]">
              <span className="font-bold text-[#1f8c5e]">↑ {h.growth.replace("+", "")}</span>
              <span className="font-medium text-[#4a4f57]">{h.vs}</span>
            </p>
          </div>
          {/* Sales by hour: the current hour wears the glowing knob */}
          <div className="hidden shrink-0 items-end gap-[5px] sm:flex" aria-label="Sales by hour" role="img">
            {HOURS.map((x, i) => {
              const now = i === 3;
              return (
                <span key={x.h} className="flex flex-col items-center gap-1">
                  <span className="relative flex h-[78px] w-[14px] items-end">
                    <span
                      className={cn("fx-col w-full rounded-[7px]", now ? "bg-[#f5a524]" : "bg-[#292b2e]/12")}
                      style={{ height: `${x.v}%`, animationDelay: `${i * 50}ms` }}
                    />
                    {now && <span className="absolute left-1/2 size-[16px] -translate-x-1/2 rounded-full border-[3px] border-white bg-[#f5a524] shadow-[0_0_0_4px_rgba(245,165,36,0.25)]" style={{ bottom: `calc(${x.v}% - 8px)` }} />}
                  </span>
                  <span className={cn("text-[10px]", now ? "font-bold text-[#292b2e]" : "text-[#6b6f78]")}>{x.h}</span>
                </span>
              );
            })}
          </div>
        </div>
        <div className="mt-auto w-full">
          <div className="flex items-baseline justify-between text-[13px]">
            <span className="font-bold text-[#292b2e]">{pct}% of daily target</span>
            <span className="font-medium text-[#4a4f57]">₹{Math.max(0, h.target - h.sales).toLocaleString("en-IN")} to go</span>
          </div>
          {/* Target as 10 loaves: filled ones are baked */}
          <div className="mt-2 grid grid-cols-10 gap-[5px]" aria-hidden>
            {Array.from({ length: 10 }, (_, i) => (
              <span key={i} className={cn("fx-bar h-[12px] rounded-full", i < filled ? "bg-[#f5a524]" : "bg-white/70")} style={{ animationDelay: `${i * 40}ms` }} />
            ))}
          </div>
          <p className="mt-2 text-[12px] font-medium text-[#4a4f57]">Target ₹{h.target.toLocaleString("en-IN")}</p>
        </div>
      </div>
      <div className="fx-stagger grid flex-1 grid-cols-1 gap-[13px] rounded-[26px] bg-white p-[17px] sm:grid-cols-2 lg:min-w-0 lg:flex-[614] lg:grid-rows-2">
        {KPIS.map((k, i) => (
          <KpiTile key={k.title} k={k} dark={i === 3} spark={SPARKS[i]} />
        ))}
      </div>
    </section>
  );
}

const SPARKS = [
  [30, 42, 36, 50, 46, 62, 58, 74],
  [44, 40, 52, 48, 58, 54, 66, 70],
  [20, 34, 30, 44, 52, 48, 64, 78],
  [36, 30, 46, 52, 44, 60, 72, 84],
];

/** Small filled sparkline, Quantro-style, in CAFCO amber. */
function Spark({ values, id, dark }: { values: number[]; id: string; dark?: boolean }) {
  const w = 96;
  const h = 44;
  const pts = values.map((v, i) => [(i * w) / (values.length - 1), h - (v / 100) * h] as [number, number]);
  const line = smoothPath(pts);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-[44px] w-[96px] overflow-visible" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#f5a524" stopOpacity={dark ? 0.45 : 0.35} />
          <stop offset="100%" stopColor="#f5a524" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path className="fx-fade" d={`${line} L${w} ${h} L0 ${h} Z`} fill={`url(#${id})`} />
      <path className="fx-draw" pathLength={1} d={line} fill="none" stroke="#f5a524" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function KpiTile({ k, dark, spark }: { k: (typeof KPIS)[number]; dark?: boolean; spark: number[] }) {
  return (
    <Link
      href={k.href}
      className={cn(
        "fx-wiggle-hover group flex min-h-[139px] flex-col justify-between rounded-[18px] border px-[16px] py-[14px] transition-[translate,filter] duration-300 hover:-translate-y-1 hover:drop-shadow-[0px_10px_14px_rgba(31,38,51,0.14)]",
        dark ? "border-[#22252a] bg-[#22252a]" : "border-[#ece8e0] bg-[#f5f3ef]",
      )}
    >
      <div className="flex items-start justify-between">
        <span className={cn("grid size-[34px] place-items-center rounded-[10px]", dark ? "bg-[#fac02e]" : "bg-white")}>
          <Image src={k.icon} alt="" width={16} height={18} className="fx-wiggle h-[17px] w-auto" />
        </span>
        <span className={cn("rounded-full px-2.5 py-[3px] text-[11.5px] font-semibold", dark ? "bg-white/10 text-white/80 group-hover:bg-white/20" : "bg-white text-[#4a4f57] group-hover:bg-[#fff4d2]")}>View →</span>
      </div>
      <div className="flex items-end justify-between gap-2">
        <div className="min-w-0">
          <p className={cn("text-[13.5px] font-medium whitespace-nowrap", dark ? "text-white/70" : "text-[#4a4f57]")}>{k.title}</p>
          <p className={cn("mt-0.5 text-[29px] leading-tight font-bold whitespace-nowrap tabular-nums", dark ? "text-white" : "text-[#04103b]")}>
            <CountUp text={k.value} />
          </p>
          <p className={cn("text-[12px] font-medium whitespace-nowrap", dark ? "text-white/60" : "text-[#4a4f57]")}>
            <span className={cn("font-bold", dark ? "text-[#6be0a3]" : "text-[#1f8c5e]")}>↑ {k.change.replace("+", "")}</span> {k.sub}
          </p>
        </div>
        <Spark values={spark} id={`spark-${k.title.replace(/\W/g, "")}`} dark={dark} />
      </div>
    </Link>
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
    <section className="relative flex flex-col overflow-hidden rounded-[18px] border border-[#ece8e0] bg-white px-[23px] pt-[17px] pb-3">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-[22px] font-bold text-[#171a1f]">Sales Trend</h2>
          <p className="mt-1 text-[14px] font-medium text-[#4a4f57]">Daily sales for this period</p>
        </div>
        <div role="tablist" aria-label="Period" className="flex rounded-full bg-[#f5f3ef] p-1">
          {(
            [
              ["last7", "This week"],
              ["prev7", "Last week"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={range === id}
              onClick={() => {
                setRange(id);
                setActive(3);
              }}
              className={cn("rounded-full px-3.5 py-[6px] text-[12.5px] font-semibold", range === id ? "bg-[#22252a] text-white" : "text-[#4a4f57] hover:text-[#171a1f]")}
            >
              {label}
            </button>
          ))}
        </div>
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

/* ───────── Top selling products: ranked tiles with a share bar ───────── */

function TopSelling() {
  const max = Math.max(...TOP_PRODUCTS.map((p) => parseInt(p.qty)));
  return (
    <section className="flex flex-col gap-3 rounded-[18px] border border-[#ece8e0] bg-[#fffbed] px-[20px] py-[17px]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-[22px] font-bold text-[#171a1f]">Top Selling</h2>
          <p className="mt-1 text-[14px] font-medium text-[#4a4f57]">Most pieces sold this month</p>
        </div>
        <Link href="/reports" className="mt-1 flex items-center gap-1.5 rounded-full border border-[#efe2bd] bg-white py-1 pr-1 pl-3 text-[12.5px] font-semibold text-[#171a1f] hover:bg-[#fff4d2]">
          Report
          <span className="grid size-[22px] place-items-center rounded-full bg-[#fac02e] text-[12px]">→</span>
        </Link>
      </div>
      <ul className="flex flex-1 flex-col justify-between gap-2">
        {TOP_PRODUCTS.map((p, i) => {
          const n = parseInt(p.qty);
          return (
            <li key={p.name} className="flex items-center gap-3 rounded-[14px] bg-white px-3 py-2">
              <span className={cn("grid size-[26px] shrink-0 place-items-center rounded-full text-[12px] font-bold", i === 0 ? "bg-[#fac02e] text-[#171a1f]" : "bg-[#f5f3ef] text-[#4a4f57]")}>{i + 1}</span>
              <span className="text-[20px]" aria-hidden>
                {p.emoji}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-[14px] font-bold text-[#171a1f]">{p.name}</span>
                  <span className="text-[13px] font-semibold whitespace-nowrap text-[#171a1f]">{p.qty}</span>
                </span>
                <span className="h-[5px] overflow-hidden rounded-full bg-[#f3ecd9]">
                  <span className="fx-bar block h-full rounded-full bg-[#f5a524]" style={{ width: `${(n / max) * 100}%` }} />
                </span>
              </span>
              <span className="shrink-0 rounded-full bg-[#e5f7e8] px-2 py-[3px] text-[11.5px] font-bold text-[#1a8547]">↑ {p.change.replace("+", "")}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ───────── Customer dues: each bill is a tile, overdue ones glow red, with a Remind pill ───────── */

function CustomerDues() {
  const [sent, setSent] = useState<string[]>([]);
  return (
    <section className="flex flex-col gap-3 rounded-[22px] border border-[#ece8e0] bg-white px-[18px] py-[15px]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-[22px] font-bold text-[#1a1c21]">Customer Dues</h2>
          <p className="mt-1 text-[13.5px] font-medium text-[#4a4f57]">
            <b className="text-[#1a1c21]">{inr(DUES_SUMMARY.outstanding)}</b> to collect · <span className="text-[#c0392b]">{inr(DUES_SUMMARY.overdue)} late</span>
          </p>
        </div>
        <Link href="/collections" className="mt-1 flex items-center gap-1.5 rounded-full border border-[#ece8e0] bg-white py-1 pr-1 pl-3 text-[12.5px] font-semibold text-[#171a1f] hover:bg-[#fff4d2]">
          All
          <span className="grid size-[22px] place-items-center rounded-full bg-[#fac02e] text-[12px]">→</span>
        </Link>
      </div>
      <ul className="flex flex-1 flex-col justify-between gap-2">
        {DUES.map((d) => {
          const late = d.status === "OVERDUE";
          const done = sent.includes(d.bill);
          return (
            <li key={d.bill} className={cn("flex items-center gap-3 rounded-[14px] border px-3 py-2", late ? "border-[#f6d3ce] bg-[#fff5f3]" : "border-[#f0e3bd] bg-[#fffbed]")}>
              <span className={cn("grid size-[34px] shrink-0 place-items-center rounded-full bg-white text-[11px] font-bold", late ? "text-[#c0392b]" : "text-[#9e6105]")}>{d.customer.slice(0, 2).toUpperCase()}</span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-[14px] font-bold text-[#1a1c21]">{d.customer}</span>
                <span className={cn("text-[11.5px] font-medium", late ? "text-[#c0392b]" : "text-[#9e6105]")}>
                  {d.bill} · {d.note}
                </span>
              </span>
              <span className="shrink-0 text-[14px] font-bold text-[#1a1c21] tabular-nums">{inr(d.amount)}</span>
              <button
                type="button"
                onClick={() => setSent((s) => [...s, d.bill])}
                disabled={done}
                className={cn(
                  "shrink-0 rounded-full border px-3 py-[5px] text-[12px] font-semibold",
                  done ? "border-transparent bg-[#e5f7e8] text-[#1a8547]" : "border-[#bfe3cd] bg-white text-[#1a8547] hover:bg-[#eaf6ef]",
                )}
              >
                {done ? "Sent ✓" : "Remind"}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ───────── Low stock: three mini cards with a stock meter and an order pill ───────── */

function LowStock({ onOrder }: { onOrder: (action: string) => void }) {
  return (
    <section className="flex flex-col gap-3 overflow-hidden rounded-[22px] border border-[#ece8e0] bg-white px-[22px] py-[15px]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-[22px] font-bold text-[#1a1c21]">Low Stock Alerts</h2>
          <p className="mt-1 text-[14px] font-medium text-[#4a4f57]">Reorder before the shelves run empty</p>
        </div>
        <Link href="/inventory" className="mt-1 flex items-center gap-1.5 rounded-full border border-[#ece8e0] bg-white py-1 pr-1 pl-3 text-[12.5px] font-semibold text-[#171a1f] hover:bg-[#fff4d2]">
          Inventory
          <span className="grid size-[22px] place-items-center rounded-full bg-[#fac02e] text-[12px]">→</span>
        </Link>
      </div>
      <ul className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
        {LOW_STOCK_ALERTS.map((r) => {
          const [have, rest] = r.onHand.split(" / ");
          const n = parseInt(have);
          const of = parseInt(rest);
          const unit = have.replace(/^\d+\s*/, "");
          const critical = n / of < 0.4;
          return (
            <li key={r.name} className={cn("flex flex-col justify-between gap-2 rounded-[16px] border p-3.5", critical ? "border-[#f6d3ce] bg-[#fff5f3]" : "border-[#f0e3bd] bg-[#fffbed]")}>
              <div className="flex items-center justify-between">
                <span className="text-[15px] font-bold text-[#1a1c21]">{r.name}</span>
                <span className={cn("rounded-full px-2 py-[2px] text-[11px] font-bold", critical ? "bg-[#fde2de] text-[#c0392b]" : "bg-[#ffedc9] text-[#9e6105]")}>{critical ? "Critical" : "Low"}</span>
              </div>
              <p className="flex items-baseline gap-1.5">
                <span className={cn("text-[30px] leading-none font-bold", critical ? "text-[#c0392b]" : "text-[#9e6105]")}>{n}</span>
                <span className="text-[13px] font-medium text-[#4a4f57]">
                  {unit} left · need {of}
                </span>
              </p>
              <span className="grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${of}, minmax(0,1fr))` }} aria-hidden>
                {Array.from({ length: of }, (_, i) => (
                  <span key={i} className={cn("h-[6px] rounded-full", i < n ? (critical ? "bg-[#e0533f]" : "bg-[#f5a524]") : "bg-[#ece6da]")} />
                ))}
              </span>
              <button type="button" onClick={() => onOrder(r.action)} className="rounded-full bg-[#22252a] py-[7px] text-[12.5px] font-semibold text-white hover:bg-[#33373d]">
                {r.action}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
