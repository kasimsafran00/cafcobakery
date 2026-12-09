"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { cn } from "@/components/ui/cn";
import { CUSTOMERS, NOTIFICATIONS, STOCK, inr } from "@/lib/mobile/data";
import { useMobile } from "./store";
import { Avatar, Circle, Icon, IconSq, Row, Sheet, type IconName } from "./ui";

/** Screen wrapper: safe-area top padding, room for the floating nav, staggered entry. */
export function Screen({ children, className }: { children: React.ReactNode; className?: string }) {
  return <main className={cn("m-in space-y-4 px-5 pt-[max(20px,env(safe-area-inset-top))] pb-[150px]", className)}>{children}</main>;
}

/** Title row for main tab screens (no back button) and inner screens (back button). */
export function TopBar({ title, sub, back, actions }: { title: string; sub?: string; back?: string; actions?: React.ReactNode }) {
  const router = useRouter();
  return (
    <header className="flex items-center gap-3 pt-2">
      {back && <Circle icon="back" label="Back" onClick={() => (history.length > 1 ? router.back() : router.push(back))} size={46} />}
      <div className="min-w-0 flex-1">
        {sub && <p className="text-[13px] font-semibold text-[#4A4E57]">{sub}</p>}
        <h1 className="truncate text-[28px] leading-tight font-bold tracking-[-0.02em] text-[#171A1F]">{title}</h1>
      </div>
      <div className="flex items-center gap-2">{actions}</div>
    </header>
  );
}

export function SearchButton() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const { customers } = useMobile();
  const hits = useMemo(() => {
    const s = q.trim().toLowerCase();
    const cs = customers.filter((c) => !s || c.name.toLowerCase().includes(s) || c.area.toLowerCase().includes(s));
    const seen = new Set<string>();
    const ps = STOCK.filter((p) => (!s || p.name.toLowerCase().includes(s)) && !seen.has(p.name) && seen.add(p.name));
    return { cs, ps };
  }, [q, customers]);
  return (
    <>
      <Circle icon="search" label="Search" onClick={() => setOpen(true)} size={46} />
      <Sheet open={open} onClose={() => setOpen(false)} title="Search" sub="Customers and products">
        <label className="flex items-center gap-2 rounded-full border border-[#ECE8E0] bg-[#F7F5F1] px-4 py-3">
          <Icon name="search" size={18} className="text-[#4A4E57]" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try “Sunrise” or “Rusk”" className="w-full bg-transparent text-[15px] font-semibold outline-none placeholder:text-[#8A8E96]" />
        </label>
        {hits.cs.length > 0 && <p className="text-[12px] font-semibold tracking-wide text-[#4A4E57] uppercase">Customers</p>}
        <div className="space-y-2">
          {hits.cs.map((c) => (
            <Row key={c.id} href={`/m/dues/${c.id}`} onClick={() => setOpen(false)} lead={<Avatar initials={c.initials} bg={c.bg} size={40} />} title={c.name} sub={c.area} right={inr(c.bills.reduce((s, b) => s + b.amount, 0))} />
          ))}
        </div>
        {hits.ps.length > 0 && <p className="text-[12px] font-semibold tracking-wide text-[#4A4E57] uppercase">Products</p>}
        <div className="space-y-2">
          {hits.ps.map((p) => (
            <Row key={p.name} href="/m/stock" onClick={() => setOpen(false)} lead={<IconSq icon={p.icon} tone={p.tone} />} title={p.name} sub={`${inr(p.unitPrice)} each`} />
          ))}
        </div>
        {hits.cs.length + hits.ps.length === 0 && <p className="py-6 text-center text-[14px] font-semibold text-[#4A4E57]">Nothing found for “{q}”</p>}
      </Sheet>
    </>
  );
}

export function BellButton() {
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(false);
  return (
    <>
      <Circle icon="bell" label="Notifications" onClick={() => { setOpen(true); setSeen(true); }} size={46} badge={seen ? undefined : NOTIFICATIONS.length} />
      <Sheet open={open} onClose={() => setOpen(false)} title="Notifications" sub="What needs you today">
        <div className="space-y-2">
          {NOTIFICATIONS.map((n) => (
            <Link key={n.title} href={n.href} onClick={() => setOpen(false)} className="m-press flex items-start gap-3 rounded-[20px] bg-[#F7F5F1] p-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full border border-[#ECE8E0] bg-white"><Icon name={n.icon as IconName} size={17} /></span>
              <span className="flex-1">
                <span className="block text-[14.5px] font-semibold text-[#171A1F]">{n.title}</span>
                <span className="block text-[12px] font-semibold text-[#4A4E57]">{n.sub}</span>
              </span>
              <span className="text-[11px] font-semibold whitespace-nowrap text-[#666A73]">{n.when}</span>
            </Link>
          ))}
        </div>
      </Sheet>
    </>
  );
}

/* ── Charts ─────────────────────────────────────────────────────────────── */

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

/** Same area chart as the desktop Sales Trend card (₹1L–₹3L axis, yellow line). Tap or drag to read a day. */
export function TrendChart({ values }: { values: readonly number[] }) {
  const W = 300, H = 140;
  const yOf = (v: number) => 4 + ((300000 - Math.max(100000, v)) / 200000) * (H - 8);
  const [active, setActive] = useState(values.length - 1);
  const days = useMemo(() => values.map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (values.length - 1 - i));
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  }), [values]);
  const xs = values.map((_, i) => 10 + (i * (W - 20)) / (values.length - 1));
  const pts = values.map((v, i) => [xs[i], yOf(v)] as [number, number]);
  const line = smoothPath([[0, pts[0][1] + 8], ...pts, [W, pts[pts.length - 1][1] - 5]]);
  const area = `${line} L${W} ${H} L0 ${H} Z`;
  const pick = (el: HTMLElement, clientX: number) => {
    const r = el.getBoundingClientRect();
    const x = ((clientX - r.left) / r.width) * W;
    let best = 0;
    xs.forEach((px, i) => { if (Math.abs(px - x) < Math.abs(xs[best] - x)) best = i; });
    setActive(best);
  };
  const ax = (xs[active] / W) * 100;
  const ay = (yOf(values[active]) / H) * 100;
  return (
    <div>
      <div className="relative flex gap-2">
        <div className="relative w-8 shrink-0 text-[10.5px] font-semibold text-[#4A4E57]" style={{ height: H }}>
          {["₹3L", "₹2.5L", "₹2L", "₹1.5L", "₹1L"].map((l, i) => <span key={l} className="absolute" style={{ top: `calc(${(i / 4) * 100}% - 7px)` }}>{l}</span>)}
        </div>
        <div className="relative flex-1 touch-none" style={{ height: H }}
          onPointerDown={(e) => pick(e.currentTarget, e.clientX)}
          onPointerMove={(e) => (e.buttons || e.pointerType === "mouse") && pick(e.currentTarget, e.clientX)}>
          {[0, 1, 2, 3, 4].map((i) => <span key={i} className="absolute inset-x-0 h-px bg-[#EFE7D3]" style={{ top: `${(i / 4) * 100}%` }} />)}
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
            <defs>
              <linearGradient id="m-trend" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#fac02e" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#fac02e" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            <path className="fx-fade" d={area} fill="url(#m-trend)" />
            <path className="fx-draw" pathLength={1} d={line} fill="none" stroke="#f5b51b" strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
          </svg>
          <span className="pointer-events-none absolute inset-y-0 border-l border-dashed border-[#CFC8B8] transition-[left] duration-200" style={{ left: `${ax}%` }} />
          <span className="pointer-events-none absolute size-[14px] -translate-1/2 rounded-full border-2 border-white bg-[#f5b51b] shadow-[0_1px_4px_rgba(0,0,0,0.2)] transition-[left,top] duration-200" style={{ left: `${ax}%`, top: `${ay}%` }} />
          <span className={cn("pointer-events-none absolute rounded-[10px] border border-[#ECE8E0] bg-white px-2.5 py-1 text-[14px] font-bold whitespace-nowrap text-[#171A1F] shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition-[left,top] duration-200", ax > 60 ? "-translate-x-[calc(100%+12px)]" : "translate-x-3")}
            style={{ left: `${ax}%`, top: `calc(${ay}% - 16px)` }}>
            {inr(values[active])}
          </span>
        </div>
      </div>
      <div className="mt-2 flex justify-between pl-10 text-[10.5px] font-semibold text-[#4A4E57]">
        {days.map((d, i) => <span key={d} className={cn(i === active && "text-[#171A1F]")}>{d.split(" ")[0]}</span>)}
      </div>
    </div>
  );
}

/** Rounded bar chart (Sales screen). The highest bar is yellow; tap a bar to read it. */
export function BarChart({ bars, fmt }: { bars: readonly { d: string; v: number }[]; fmt: (v: number) => string }) {
  const max = Math.max(...bars.map((b) => b.v));
  const top = bars.findIndex((b) => b.v === max);
  const [sel, setSel] = useState<number | null>(null);
  const on = sel ?? top;
  return (
    <div className="flex h-[200px] items-end gap-2">
      {bars.map((b, i) => (
        <button key={b.d + i} type="button" onClick={() => setSel(i)} aria-label={`${b.d}: ${fmt(b.v)}`} className="m-press group relative flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
          <span className="relative w-full">
          <span className={cn("absolute bottom-[calc(100%+6px)] left-1/2 -translate-x-1/2 rounded-full bg-[#22252A] px-2 py-1 text-[11px] font-bold whitespace-nowrap text-white transition-opacity", i === on ? "opacity-100" : "opacity-0")}>{fmt(b.v)}</span>
          <span className={cn("m-bar block w-full rounded-[14px] transition-colors duration-300", i === on ? "bg-[linear-gradient(180deg,#FAC02E,#FFE7A3)]" : "bg-[#ECE6DA]")}
            style={{ height: `${Math.max(12, (b.v / max) * 140)}px`, animationDelay: `${i * 0.04}s` }} />
          </span>
          <span className={cn("text-[11.5px] font-semibold", i === on ? "text-[#171A1F]" : "text-[#4A4E57]")}>{b.d}</span>
        </button>
      ))}
    </div>
  );
}

export const findCustomer = (id: string) => CUSTOMERS.find((c) => c.id === id);
