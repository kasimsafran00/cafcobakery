"use client";

import Image from "next/image";
import { CountUp } from "@/components/ui/CountUp";
import Link from "next/link";
import { useMemo, useState } from "react";
import { cn } from "@/components/ui/cn";
import { DateRange } from "@/components/app/flow";
import { Bell } from "@/components/app/kit";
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
    <div className="fx-stagger min-h-full w-full bg-[#f5f3ef] px-5 py-8 leading-[normal] sm:px-8 lg:pt-[42px] lg:pr-[42px] lg:pb-[17px] lg:pl-[31px]">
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
        <DateRange className="text-[14px] font-medium lg:ml-auto" />
        <Bell className="lg:ml-4" />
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

/* ───────── Version B: bento pastel. Hero = target gauge, pastel KPI tiles, bar trend, donut top sellers ───────── */

function Gauge({ pct }: { pct: number }) {
  return (
    <svg viewBox="0 0 220 120" className="w-[310px]" aria-hidden>
      <defs>
        <linearGradient id="g-amber" x1="0" x2="1">
          <stop offset="0" stopColor="#ffd25e" />
          <stop offset="1" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      <path d="M20 110 A90 90 0 0 1 200 110" fill="none" stroke="#f1ece1" strokeWidth="18" strokeLinecap="round" />
      <path pathLength={1} d="M20 110 A90 90 0 0 1 200 110" fill="none" stroke="url(#g-amber)" strokeWidth="18" strokeLinecap="round" strokeDasharray={`${pct / 100} 1`} />
    </svg>
  );
}

function HeroCard() {
  const h = HERO.today;
  const pct = Math.min(100, Math.round((h.sales / h.target) * 100));
  return (
    <section className="mt-5 grid gap-[13px] lg:mt-[13px] lg:h-[340px] lg:grid-cols-[506fr_614fr]">
      <div className="relative flex flex-col overflow-hidden rounded-[26px] border border-[#ece8e0] bg-white px-[28px] pt-[22px] pb-[20px]">
        <span aria-hidden className="pointer-events-none absolute -top-16 -right-16 size-[200px] rounded-full bg-[radial-gradient(circle,#ffe18c_0%,rgba(255,225,140,0)_70%)]" />
        <div className="relative flex items-center justify-between">
          <div>
            <p className="text-[13px] font-semibold tracking-[0.08em] text-[#9e6105]">TODAY&apos;S SALES</p>
            <p className="mt-0.5 text-[13px] font-medium text-[#4a4f57]">Target ₹{h.target.toLocaleString("en-IN")}</p>
          </div>
          <span className="rounded-full bg-[#e8f7eb] px-3 py-1.5 text-[13px] font-bold text-[#1f8c5e]">↑ {h.growth.replace("+", "")} vs yesterday</span>
        </div>
        <div className="relative mt-1 flex flex-1 flex-col items-center justify-center">
          <Gauge pct={pct} />
          <div className="-mt-[78px] flex flex-col items-center">
            <p className="text-[40px] leading-none font-bold text-[#171a1f] tabular-nums">
              <CountUp text={`₹${h.sales.toLocaleString("en-IN")}`} duration={1200} />
            </p>
            <p className="mt-1.5 text-[13px] font-semibold text-[#4a4f57]">
              {pct}% of target · ₹{Math.max(0, h.target - h.sales).toLocaleString("en-IN")} to go
            </p>
          </div>
        </div>
        <div className="relative mt-3 grid grid-cols-3 divide-x divide-[#ece8e0] rounded-[16px] bg-[#f7f5f1] py-2.5">
          {[
            ["46", "Bills today"],
            ["₹6,188", "Avg bill"],
            ["38", "Shops served"],
          ].map(([v, l]) => (
            <div key={l} className="text-center">
              <p className="text-[17px] font-bold text-[#171a1f]">{v}</p>
              <p className="text-[11.5px] font-medium text-[#4a4f57]">{l}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="fx-stagger grid grid-cols-1 gap-[13px] sm:grid-cols-2 lg:grid-rows-2">
        {KPIS.map((k, i) => (
          <Link
            key={k.title}
            href={k.href}
            className="fx-wiggle-hover group relative flex flex-col justify-between overflow-hidden rounded-[22px] p-[18px] transition-[translate] duration-300 hover:-translate-y-1"
            style={{ background: PASTELS[i].bg }}
          >
            <span aria-hidden className="pointer-events-none absolute -right-8 -bottom-10 size-[120px] rounded-full opacity-60" style={{ background: PASTELS[i].blob }} />
            <div className="relative flex items-start justify-between">
              <p className="text-[14.5px] font-semibold text-[#292b2e]">{k.title}</p>
              <span className="grid size-[30px] place-items-center rounded-full bg-white text-[14px] text-[#171a1f] transition-transform group-hover:rotate-45">↗</span>
            </div>
            <div className="relative flex items-end justify-between gap-2">
              <div>
                <p className="text-[32px] leading-none font-bold text-[#171a1f] tabular-nums">
                  <CountUp text={k.value} />
                </p>
                <p className="mt-2 text-[12.5px] font-medium text-[#4a4f57]">
                  <span className="rounded-full bg-white/80 px-2 py-[2px] font-bold" style={{ color: PASTELS[i].ink }}>
                    ↑ {k.change.replace("+", "")}
                  </span>{" "}
                  {k.sub}
                </p>
              </div>
              <span className="grid size-[44px] shrink-0 place-items-center rounded-[14px] bg-white/90">
                <Image src={k.icon} alt="" width={18} height={20} className="fx-wiggle h-[20px] w-auto" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

const PASTELS = [
  { bg: "#fff1c4", blob: "#ffe08a", ink: "#9e6105" },
  { bg: "#dff3e7", blob: "#bfe6cf", ink: "#1f8c5e" },
  { bg: "#ebe7fb", blob: "#d6cff6", ink: "#5b47b8" },
  { bg: "#ffe6d6", blob: "#ffcfb3", ink: "#b4541a" },
];

/* ───────── Sales trend as rounded bars, today highlighted ───────── */

function SalesTrend() {
  const [range, setRange] = useState<"last7" | "prev7">("last7");
  const values = SALES_TREND[range];
  const [active, setActive] = useState(values.length - 1);
  const lo = 100000;
  const hi = 300000;
  const pctOf = (v: number) => Math.max(6, ((v - lo) / (hi - lo)) * 100);
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  const days = useMemo(() => {
    const end = new Date();
    if (range === "prev7") end.setDate(end.getDate() - 7);
    return values.map((_, i) => {
      const d = new Date(end);
      d.setDate(end.getDate() - (values.length - 1 - i));
      return d.toLocaleDateString("en-US", { weekday: "short" });
    });
  }, [range, values]);

  return (
    <section className="flex flex-col rounded-[22px] border border-[#ece8e0] bg-white px-[23px] pt-[17px] pb-3">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-[22px] font-bold text-[#171a1f]">Sales Trend</h2>
          <p className="mt-1 text-[14px] font-medium text-[#4a4f57]">
            Daily average <b className="text-[#171a1f]">{inr(Math.round(avg))}</b>
          </p>
        </div>
        <div role="tablist" aria-label="Period" className="flex rounded-full border border-[#ece8e0] p-1">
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
                setActive(6);
              }}
              className={cn("rounded-full px-3.5 py-[5px] text-[12.5px] font-semibold", range === id ? "bg-[#fac02e] text-[#171a1f]" : "text-[#4a4f57] hover:text-[#171a1f]")}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="relative mt-3 flex min-h-[150px] flex-1 items-end gap-3 px-1 pt-3 pb-6">
        <span className="pointer-events-none absolute inset-x-0 border-t border-dashed border-[#e0d8c6]" style={{ bottom: `calc(24px + (100% - 36px) * ${pctOf(avg) / 100})` }} />
        {values.map((v, i) => {
          const on = i === active;
          return (
            <button key={i} type="button" onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(i)} className="relative flex h-full flex-1 flex-col items-center justify-end" aria-label={`${days[i]}: ${inr(v)}`}>
              {on && <span className="absolute z-10 -translate-y-1 rounded-[8px] bg-[#171a1f] px-2 py-1 text-[12px] font-semibold whitespace-nowrap text-white" style={{ bottom: `calc(${pctOf(v)}% + 8px)` }}>{inr(v)}</span>}
              <span
                className={cn("fx-col w-full max-w-[54px] rounded-[12px] transition-colors", on ? "bg-[linear-gradient(180deg,#ffd25e,#f59e0b)]" : "bg-[#f3eee3] hover:bg-[#ece3cf]")}
                style={{ height: `${pctOf(v)}%`, animationDelay: `${i * 50}ms` }}
              />
              <span className={cn("absolute -bottom-5 text-[11.5px]", on ? "font-bold text-[#171a1f]" : "text-[#4a4f57]")}>{days[i]}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

/* ───────── Top selling: donut of share + legend ───────── */

const DONUT = ["#f59e0b", "#34b77a", "#8b7cf0", "#e3ddd0"];

function TopSelling() {
  const qty = TOP_PRODUCTS.map((p) => parseInt(p.qty));
  const others = 290;
  const all = [...qty, others];
  const total = all.reduce((a, b) => a + b, 0);
  const C = 2 * Math.PI * 40;
  let acc = 0;
  return (
    <section className="flex flex-col gap-3 rounded-[22px] border border-[#ece8e0] bg-[#fffbed] px-[22px] py-[17px]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-[22px] font-bold text-[#171a1f]">Top Selling</h2>
          <p className="mt-1 text-[14px] font-medium text-[#4a4f57]">Share of pieces sold</p>
        </div>
        <Link href="/reports" className="mt-1 text-[13px] font-bold text-[#171a1f] underline">
          Report
        </Link>
      </div>
      <div className="flex flex-1 items-center gap-5">
        <div className="relative size-[132px] shrink-0">
          <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
            {all.map((q, i) => {
              const len = (q / total) * C;
              const el = <circle key={i} cx="50" cy="50" r="40" fill="none" stroke={DONUT[i]} strokeWidth="14" strokeDasharray={`${Math.max(0, len - 1.5)} ${C}`} strokeDashoffset={-acc} />;
              acc += len;
              return el;
            })}
          </svg>
          <div className="absolute inset-0 grid place-items-center text-center">
            <div>
              <p className="text-[20px] leading-none font-bold text-[#171a1f]">{total.toLocaleString("en-IN")}</p>
              <p className="text-[11px] font-medium text-[#4a4f57]">pcs sold</p>
            </div>
          </div>
        </div>
        <ul className="flex min-w-0 flex-1 flex-col gap-2.5">
          {[...TOP_PRODUCTS.map((p) => ({ name: p.name, n: parseInt(p.qty), change: p.change })), { name: "Others", n: others, change: "" }].map((p, i) => (
            <li key={p.name} className="flex items-center gap-2 text-[13.5px]">
              <span className="size-[10px] shrink-0 rounded-[3px]" style={{ background: DONUT[i] }} />
              <span className="min-w-0 flex-1 truncate font-semibold text-[#171a1f]">{p.name}</span>
              <span className="font-bold text-[#171a1f]">{Math.round((p.n / total) * 100)}%</span>
              {p.change && <span className="w-[48px] text-right text-[11.5px] font-bold text-[#1a8547]">↑{p.change.replace("+", "")}</span>}
              {!p.change && <span className="w-[48px]" />}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────── Customer dues: aging bar + compact list ───────── */

function CustomerDues() {
  const total = DUES.reduce((a, d) => a + d.amount, 0);
  const tone = (d: (typeof DUES)[number]) => (d.note.startsWith("12") ? "#e0533f" : d.status === "OVERDUE" ? "#f5a524" : "#34b77a");
  return (
    <section className="flex flex-col gap-3 rounded-[22px] border border-[#ece8e0] bg-white px-[20px] py-[15px]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-[22px] font-bold text-[#1a1c21]">Customer Dues</h2>
          <p className="mt-1 text-[14px] font-medium text-[#4a4f57]">
            <b className="text-[#1a1c21]">{inr(DUES_SUMMARY.outstanding)}</b> outstanding
          </p>
        </div>
        <Link href="/collections" className="mt-1 text-[13px] font-bold text-[#1a1c21] underline">
          View dues
        </Link>
      </div>
      <div>
        <div className="flex h-[12px] gap-1 overflow-hidden rounded-full" aria-hidden>
          {DUES.map((d) => (
            <span key={d.bill} className="fx-bar h-full rounded-full" style={{ width: `${(d.amount / total) * 100}%`, background: tone(d) }} />
          ))}
        </div>
        <p className="mt-1.5 flex justify-between text-[11px] font-medium text-[#4a4f57]">
          <span>Oldest first</span>
          <span className="text-[#c0392b]">{inr(DUES_SUMMARY.overdue)} overdue</span>
        </p>
      </div>
      <ul className="flex flex-1 flex-col justify-between">
        {DUES.map((d, i) => (
          <li key={d.bill} className={cn("flex items-center gap-3 py-1.5", i < DUES.length - 1 && "border-b border-dashed border-[#ece8e0]")}>
            <span className="h-[30px] w-[4px] rounded-full" style={{ background: tone(d) }} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-[14px] font-bold text-[#1a1c21]">{d.customer}</span>
              <span className="text-[11.5px] font-medium text-[#4a4f57]">
                {d.bill} · {d.note}
              </span>
            </span>
            <span className="text-[14px] font-bold text-[#1a1c21] tabular-nums">{inr(d.amount)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ───────── Low stock: meters with round + order buttons ───────── */

function LowStock({ onOrder }: { onOrder: (action: string) => void }) {
  return (
    <section className="flex flex-col gap-3 rounded-[22px] border border-[#ece8e0] bg-white px-[24px] py-[15px]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-[22px] font-bold text-[#1a1c21]">Low Stock Alerts</h2>
          <p className="mt-1 text-[14px] font-medium text-[#4a4f57]">Restock these before tomorrow&apos;s round</p>
        </div>
        <Link href="/inventory" className="mt-1 rounded-full bg-[#171a1f] px-3.5 py-[7px] text-[12.5px] font-semibold text-white hover:bg-[#33373d]">
          Restock all
        </Link>
      </div>
      <ul className="flex flex-1 flex-col justify-between">
        {LOW_STOCK_ALERTS.map((r, i) => {
          const [have, rest] = r.onHand.split(" / ");
          const n = parseInt(have);
          const of = parseInt(rest);
          const p = n / of;
          return (
            <li key={r.name} className={cn("grid grid-cols-[120px_minmax(0,1fr)_auto_34px] items-center gap-4 py-2", i < LOW_STOCK_ALERTS.length - 1 && "border-b border-[#f3efe6]")}>
              <span className="flex flex-col">
                <span className="text-[14.5px] font-bold text-[#1a1c21]">{r.name}</span>
                <span className="text-[11.5px] font-medium text-[#4a4f57]">{r.onHand} reorder</span>
              </span>
              <span className="h-[10px] overflow-hidden rounded-full bg-[#f3efe6]">
                <span className="fx-bar block h-full rounded-full" style={{ width: `${p * 100}%`, background: p < 0.4 ? "#e0533f" : "#f5a524" }} />
              </span>
              <span className="text-[12.5px] font-semibold whitespace-nowrap text-[#4a4f57]">{r.action}</span>
              <button type="button" aria-label={r.action} onClick={() => onOrder(r.action)} className="grid size-[34px] place-items-center rounded-full bg-[#fac02e] text-[18px] font-bold text-[#171a1f] hover:brightness-95">
                +
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
