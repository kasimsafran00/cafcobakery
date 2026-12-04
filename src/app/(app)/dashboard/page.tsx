"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Icon, type IconName } from "@/components/app/icons";
import { cn } from "@/components/ui/cn";
import { BILLS, DRIVERS, HERO, INVENTORY, KPIS, inr, stockStatus, type Period } from "@/lib/demo/data";
import { useOnboarding } from "@/lib/onboarding/store";

const PERIODS: { id: Period; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "week", label: "This week" },
  { id: "month", label: "This month" },
];

function greeting(d: Date) {
  const h = d.getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default function DashboardPage() {
  const { state } = useOnboarding();
  const [period, setPeriod] = useState<Period>("today");
  const [toast, setToast] = useState<string | null>(null);
  const now = new Date();
  const first = state.account?.name.split(" ")[0] ?? "there";
  const city = state.business?.city ?? "Kozhikode";
  const say = (t: string) => {
    setToast(t);
    setTimeout(() => setToast(null), 2600);
  };

  const low = INVENTORY.filter((i) => i.category !== "Finished goods" && ["Critical", "Low"].includes(stockStatus(i)))
    .sort((a, b) => a.qty / a.reorderAt - b.qty / b.reorderAt)
    .slice(0, 3);
  const critical = INVENTORY.filter((i) => stockStatus(i) === "Critical").length;

  return (
    <div className="mx-auto max-w-[1202px] px-5 py-8 sm:px-10 lg:pt-[34px]">
      {/* Header */}
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[26px] leading-tight font-bold text-[#22252a]">
            {greeting(now)}, {first}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
            {"  ·  "}
            {city}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex rounded-xl border border-line bg-white p-[5px]" role="tablist" aria-label="Period">
            {PERIODS.map((p) => (
              <button
                key={p.id}
                role="tab"
                aria-selected={period === p.id}
                onClick={() => setPeriod(p.id)}
                className={cn(
                  "h-[30px] rounded-lg px-3.5 text-[13px] font-medium",
                  period === p.id ? "bg-[#202326] text-white" : "text-[#3a3d42] hover:bg-canvas",
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
          <label className="hidden h-10 w-[263px] items-center gap-2.5 rounded-xl border border-line bg-white px-[15px] text-[13px] text-muted xl:flex">
            <Icon name="search" className="size-[18px]" />
            <input className="w-full bg-transparent outline-none placeholder:text-muted" placeholder="Search bills, customers, products" />
          </label>
          <button
            type="button"
            aria-label="Notifications"
            onClick={() => say("No new notifications")}
            className="grid size-[42px] place-items-center rounded-xl border border-line bg-white"
          >
            <Icon name="bell" className="size-[18px]" />
          </button>
          <button
            type="button"
            onClick={() => say("Billing opens with the Sales & bills module")}
            className="flex h-[38px] items-center gap-1.5 rounded-xl bg-brand px-3.5 text-[13px] font-semibold text-ink"
          >
            <Icon name="plus" className="size-4" /> New bill
          </button>
        </div>
      </header>

      <HeroCard period={period} />

      {/* Needs you today */}
      <section className="mt-4 rounded-[22px] border-2 border-brand bg-white px-[26px] pt-[22px] pb-[22px]">
        <div className="flex items-center gap-2.5">
          <h2 className="text-lg font-bold text-ink">Needs you today</h2>
          <span className="rounded-full bg-brand px-2 py-0.5 text-xs font-bold">3</span>
          <span className="h-px flex-1 bg-line" />
          <span className="text-xs text-muted">Clear these first</span>
        </div>
        <div className="mt-3.5 grid gap-3 md:grid-cols-3">
          <ActionCard icon="pkg" tone="red" title={`${critical} items critically low`} text="Flour and yeast run out before tomorrow’s bake" cta="Reorder" onClick={() => say("Reorder list opened in Inventory")} href="/inventory" />
          <ActionCard icon="wallet" tone="amber" title="₹42,800 in customer dues" text="23 accounts · 5 overdue by 7+ days" cta="Remind" onClick={() => say("Reminders queued for 5 overdue accounts")} />
          <ActionCard icon="deliveries" tone="blue" title="6 deliveries not assigned" text="Route C · leaves at 9:00 AM" cta="Assign" onClick={() => say("Pick a driver for Route C in Deliveries")} />
        </div>
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1fr_0.925fr]">
        {/* Deliveries */}
        <Panel title="Today's deliveries" link={{ href: "/deliveries", label: "Open map →" }}>
          <p className="mt-3 flex items-baseline gap-1.5">
            <span className="text-[34px] font-bold text-ink">9</span>
            <span className="text-[15px] text-muted">of 18 delivered</span>
          </p>
          <div className="mt-3 flex h-2.5 gap-[3px]">
            <span className="w-[49%] rounded-full bg-[#1f7a4a]" />
            <span className="w-[16%] rounded-full bg-brand" />
            <span className="flex-1 rounded-full bg-[#e2dfd8]" />
          </div>
          <div className="mt-3.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
            <Legend color="bg-[#1f7a4a]">Delivered 9</Legend>
            <Legend color="bg-brand">On the way 3</Legend>
            <Legend color="bg-[#c9c6bf]">Not assigned 6</Legend>
          </div>
          <ul className="mt-3.5 flex flex-col gap-3.5">
            {DRIVERS.map((d) => (
              <li key={d.name} className="flex items-center gap-3 rounded-[14px] bg-canvas p-3">
                <span className="grid size-9 place-items-center rounded-full bg-brand-soft text-xs font-bold text-[#8f660a]">{d.initials}</span>
                <span className="flex-1">
                  <span className="block text-sm font-semibold text-ink">{d.name}</span>
                  <span className="block text-xs text-muted">{d.route}</span>
                </span>
                <span className="w-20 text-right">
                  <span className="block text-xs font-medium text-ink">
                    {d.done} of {d.total} stops
                  </span>
                  <span className="mt-1.5 block h-1.5 rounded-full bg-[#e2dfd8]">
                    <span className="block h-full rounded-full bg-[#1f7a4a]" style={{ width: `${(d.done / d.total) * 100}%` }} />
                  </span>
                </span>
              </li>
            ))}
            <li className="flex items-center gap-3 rounded-[14px] bg-[#e9effc] p-3">
              <span className="grid size-9 place-items-center rounded-full bg-white text-sm font-bold text-[#3a5bd9]">?</span>
              <span className="flex-1">
                <span className="block text-sm font-semibold text-ink">No driver yet</span>
                <span className="block text-xs text-muted">Route C · 6 stops · leaves 9:00</span>
              </span>
              <button type="button" onClick={() => say("Pick a driver for Route C in Deliveries")} className="rounded-lg bg-[#202326] px-3 py-1.5 text-xs font-semibold text-white">
                Assign
              </button>
            </li>
          </ul>
        </Panel>

        {/* Low stock */}
        <Panel title="Low stock" badge={<span className="rounded-full bg-danger-soft px-2 py-0.5 text-[11px] font-semibold text-danger">{critical} critical</span>}>
          <p className="mt-3 text-[13px] text-muted">{low.length} items below reorder level</p>
          <ul className="mt-3.5 flex flex-col gap-3.5">
            {low.map((i) => {
              const s = stockStatus(i);
              return (
                <li key={i.sku} className="flex items-center gap-3 rounded-[14px] bg-canvas px-3.5 py-3.5">
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                      {i.name}
                      <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-semibold", s === "Critical" ? "bg-danger-soft text-danger" : "bg-[#fff1d6] text-[#8a5a00]")}>
                        {s}
                      </span>
                    </span>
                    <span className="mt-1 block text-xs text-muted">
                      {i.qty} {i.unit} left · reorder at {i.reorderAt}
                    </span>
                    <span className="mt-2 block h-1.5 rounded-full bg-[#e2dfd8]">
                      <span className={cn("block h-full rounded-full", s === "Critical" ? "bg-danger" : "bg-brand")} style={{ width: `${Math.min(100, (i.qty / i.reorderAt) * 100)}%` }} />
                    </span>
                  </span>
                  <button type="button" onClick={() => say(`Purchase order drafted for ${i.name}`)} className="rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink">
                    Reorder
                  </button>
                </li>
              );
            })}
          </ul>
          <Link href="/inventory" className="mt-5 inline-block text-[13px] font-semibold text-ink hover:underline">
            View inventory →
          </Link>
        </Panel>

        {/* Recent bills */}
        <Panel title="Recent bills" link={{ href: "/sales", label: "View all →" }}>
          <ul className="mt-1.5 divide-y divide-line">
            {BILLS.map((b) => (
              <li key={b.no} className="flex items-center justify-between py-3.5">
                <span>
                  <span className="block text-sm font-semibold text-ink">{b.customer}</span>
                  <span className="block text-xs text-muted">
                    {b.no} · {b.time}
                  </span>
                </span>
                <span className="text-right">
                  <span className="block text-sm font-bold text-ink">{inr(b.amount)}</span>
                  <span className={cn("mt-1 inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold", b.status === "Paid" ? "bg-success-soft text-success" : "bg-[#fff1d6] text-[#8a5a00]")}>
                    {b.status}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex items-center justify-between rounded-xl bg-brand-soft px-3 py-2.5 text-xs">
            <span className="text-[#5c4300]">On credit today</span>
            <span className="font-bold text-ink">{inr(BILLS.filter((b) => b.status === "Credit").reduce((s, b) => s + b.amount, 0))}</span>
          </div>
        </Panel>
      </div>

      {toast && (
        <div role="status" className="fixed right-6 bottom-6 z-50 rounded-xl bg-[#202326] px-4 py-3 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}

/* ───────── Hero card: kasim's original design, kept exactly as in Figma (949:2017) ───────── */

function HeroCard({ period }: { period: Period }) {
  const h = HERO[period];
  const pct = Math.min(100, Math.round((h.sales / h.target) * 100));
  return (
    <section className="mt-[26px] flex flex-col overflow-hidden rounded-[26px] border border-[#f0e0ba] bg-[#fffcf2] xl:h-[340px] xl:flex-row">
      <div className="flex shrink-0 flex-col items-start gap-[13px] rounded-[26px] bg-[#fffcf2] pt-[30px] pr-[32px] pb-[28px] pl-[36px] xl:w-[506px]">
        <p className="rounded-[20px] bg-[#333b40] px-3 py-[7px] text-[10px] font-semibold whitespace-pre text-[#ffe4b4]">{h.badge}</p>
        <p className="text-[15px] font-medium text-[#292b2e]">{h.label}</p>
        <p className="text-[44px] leading-normal font-bold whitespace-nowrap text-[#292b2e]">₹ {h.sales.toLocaleString("en-IN")}</p>
        <p className="flex items-center rounded-[10px] bg-[#e8f7eb] px-3 py-2">
          <span className="text-[13px] font-bold text-[#1f8c5e]">{h.growth}</span>
          <span className="text-[12px] font-medium whitespace-pre text-[#6e7073]">{`  ${h.vs}`}</span>
        </p>
        <p className="text-[12px] font-medium whitespace-pre text-[#292b2e]">{`${h.targetLabel}  ·  ${"₹" + h.target.toLocaleString("en-IN")}`}</p>
        <div className="h-[10px] w-full max-w-[470px] overflow-hidden rounded-[6px] bg-[#ede3c9]">
          <div className="h-[10px] rounded-[6px] bg-[#fabf2e] transition-[width] duration-500" style={{ width: `${pct}%` }} />
        </div>
        <p className="text-[12px] font-semibold whitespace-pre text-[#292b2e]">
          {`${pct}% achieved   ·   ${"₹" + Math.max(0, h.target - h.sales).toLocaleString("en-IN")} to go`}
        </p>
      </div>
      <div className="grid flex-1 grid-cols-1 gap-x-6 gap-y-5 rounded-[26px] bg-[#fff0cc] p-[21px] sm:grid-cols-2 xl:w-[614px] xl:flex-none xl:grid-rows-2">
        {KPIS.map((k) => (
          <div key={k.title} className="flex min-h-[139px] items-center rounded-[16px] bg-white px-[16.324px] py-3 font-kpi xl:py-0 drop-shadow-[0px_3px_5px_rgba(31,38,51,0.07)]">
            <div className="flex w-full items-center justify-between gap-[30.607px]">
              <div className="flex min-w-0 flex-col gap-[10.202px]">
                <p className="text-[14.283px] font-semibold whitespace-nowrap text-[#797d8c]">{k.title}</p>
                <p className="text-[32.648px] leading-normal font-bold whitespace-nowrap text-[#04103b]">{k.value}</p>
                <p className="text-[13.263px] font-medium text-[#797d8c]">{k.sub}</p>
              </div>
              <div className="flex h-[102px] w-[79.579px] shrink-0 flex-col items-end justify-between">
                <Image src={k.icon} alt="" width={k.w} height={k.h} />
                <p className="flex items-center gap-[13.263px]">
                  <Image src="/dashboard/trend-up.svg" alt="" width={20.782} height={21.032} />
                  <span className="text-[14.283px] font-bold whitespace-nowrap text-[#43be83]">{k.change}</span>
                </p>
                <Link href={k.href} className="text-right text-[12.243px] font-semibold text-[#5041bc] underline">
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

/* ───────── Small pieces ───────── */

const TONES = {
  red: "bg-danger-soft text-danger",
  amber: "bg-brand-soft text-[#8f660a]",
  blue: "bg-[#e6ecfd] text-[#3a5bd9]",
};

function ActionCard({
  icon,
  tone,
  title,
  text,
  cta,
  onClick,
  href,
}: {
  icon: IconName;
  tone: keyof typeof TONES;
  title: string;
  text: string;
  cta: string;
  onClick: () => void;
  href?: string;
}) {
  const btn = "shrink-0 rounded-lg bg-[#202326] px-3.5 py-2 text-[13px] font-semibold text-white";
  return (
    <div className="flex items-center gap-3 rounded-[14px] bg-canvas px-3 py-3.5">
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", TONES[tone])}>
        <Icon name={icon} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-ink">{title}</span>
        <span className="block text-xs text-muted">{text}</span>
      </span>
      {href ? (
        <Link href={href} className={btn}>
          {cta}
        </Link>
      ) : (
        <button type="button" onClick={onClick} className={btn}>
          {cta}
        </button>
      )}
    </div>
  );
}

function Panel({
  title,
  link,
  badge,
  children,
}: {
  title: string;
  link?: { href: string; label: string };
  badge?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[22px] border border-line bg-white px-[25px] pt-[23px] pb-6">
      <div className="flex items-center gap-2">
        <h2 className="text-[17px] font-bold text-ink">{title}</h2>
        <span className="h-px flex-1" />
        {link && (
          <Link href={link.href} className="text-[13px] font-semibold text-ink hover:underline">
            {link.label}
          </Link>
        )}
        {badge}
      </div>
      {children}
    </section>
  );
}

function Legend({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={cn("size-2 rounded-full", color)} />
      {children}
    </span>
  );
}
