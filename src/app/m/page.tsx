"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/onboarding/Logo";
import { BellButton, Screen, SearchButton, TrendChart } from "@/components/mobile/parts";
import { useMobile } from "@/components/mobile/store";
import { Avatar, Card, CardHead, Circle, FilterChip, IconSq, Progress, Row, Sheet, Tile, Toggle } from "@/components/mobile/ui";
import { OTHER_DUES, PROFILE, SALES_TREND, STOCK, TOP_SELLING, inr } from "@/lib/mobile/data";

const ROUTES = ["All routes", "Route 1 · City", "Route 2 · Beach Rd", "Route 3 · Feroke"];

export default function Overview() {
  const { today, customers } = useMobile();
  const [greet, setGreet] = useState("Good morning");
  const [period, setPeriod] = useState<string | null>("Today");
  const [route, setRoute] = useState<string | null>("All routes");
  const [filters, setFilters] = useState(false);
  useEffect(() => {
    const h = new Date().getHours();
    setGreet(h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening");
  }, []);

  const dues = customers.reduce((s, c) => s + c.bills.reduce((a, b) => a + b.amount, 0), 0) + OTHER_DUES.aging.reduce((a, b) => a + b, 0);
  const dueCustomers = customers.filter((c) => c.bills.length).length + OTHER_DUES.customers;
  const trend = [...SALES_TREND.slice(0, -1), Math.max(SALES_TREND[6], SALES_TREND[6] - 48250 + today.sales)];
  const active = [period, route !== "All routes" ? route : null].filter(Boolean).length;

  return (
    <Screen>
      <header className="flex items-center justify-between pt-1">
        <Logo size={0.6} />
        <div className="flex items-center gap-2">
          <SearchButton />
          <BellButton />
          <Link href="/m/account" aria-label="Account" className="m-press rounded-full"><Avatar initials={PROFILE.initials} bg="#FAC02E" size={46} /></Link>
        </div>
      </header>

      <div>
        <p className="text-[14px] font-semibold text-[#4A4E57]">{greet}, {PROFILE.name.split(" ")[0]}</p>
        <h1 className="text-[30px] leading-tight font-bold tracking-[-0.02em]">Bakery insights</h1>
      </div>

      <div className="no-scrollbar -mx-5 flex items-center gap-2 overflow-x-auto px-5">
        <Circle icon="sliders" label="Filters" onClick={() => setFilters(true)} size={46} badge={active || undefined} />
        {period && <FilterChip label={period} onRemove={() => setPeriod(null)} />}
        {route && <FilterChip label={route} onRemove={() => setRoute(null)} />}
      </div>

      <Card className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            {today.drivers.map((d) => <Avatar key={d.initials} initials={d.initials} bg={d.bg} size={34} className="ring-2 ring-white" />)}
          </div>
          <p className="flex-1 text-[13.5px] font-semibold text-[#4A4E57]">{today.drivers.length} drivers on route</p>
          <Circle icon="arrow" label="Open sales" href="/m/sales" size={42} />
        </div>
        <div>
          <p className="text-[12px] font-semibold text-[#666A73]">Updated just now</p>
          <h2 className="text-[20px] font-bold">{period ?? "This week"} at CAFCO</h2>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Tile hi icon="trend" label="Sales" value={inr(today.sales)} sub={`${today.bills} bills today`} href="/m/sales" />
          <Tile icon="coins" label="Collected" value={inr(today.collected)} sub={`+${inr(today.collectedDelta + today.collected - 31400)} vs yesterday`} href="/m/dues" />
          <Tile icon="wallet" label="Customer dues" value={inr(dues)} sub={`${dueCustomers} customers`} href="/m/dues" />
          <Tile icon="bag" label="Orders" value={String(today.orders)} sub={`${today.deliveriesLeft} deliveries left`} href="/m/stock" />
        </div>
      </Card>

      <Card className="space-y-4 border-[#FFE5A5] bg-[#FFFCF2]">
        <CardHead icon="chart" title="Sales trend" sub="Daily sales · last 7 days" href="/m/sales" />
        <TrendChart values={trend} />
      </Card>

      <Card className="space-y-3">
        <CardHead icon="alert" title="Running low" sub={`${STOCK.filter((s) => s.tag === "Low stock").length} items below need`} href="/m/stock" label="Open stock" />
        {STOCK.filter((s) => s.tag === "Low stock").slice(0, 3).map((s) => (
          <Link key={s.name} href="/m/stock" className="m-press flex items-center gap-3 rounded-[20px] bg-[#F7F5F1] p-3">
            <IconSq icon={s.icon} tone={s.tone} />
            <span className="min-w-0 flex-1 space-y-1.5">
              <span className="flex justify-between text-[14px] font-semibold"><span>{s.name}</span><span className="text-[#C9372C]">{s.left} left</span></span>
              <Progress value={s.left / s.need} color={s.left / s.need < 0.3 ? "#E5483D" : "#FAC02E"} h={6} />
            </span>
          </Link>
        ))}
      </Card>

      <Card className="space-y-3">
        <CardHead icon="trend" title="Top selling" sub="This week" href="/m/sales" label="Open sales" />
        {TOP_SELLING.map((t, i) => (
          <Row key={t.name} num={String(i + 1)} lead={<IconSq icon={t.icon} tone={t.tone} />} title={t.name} sub={t.qty} right={inr(t.value)} highlight={i === 0} />
        ))}
      </Card>

      <Sheet open={filters} onClose={() => setFilters(false)} title="Filters" sub="Choose what the overview shows">
        <p className="text-[13px] font-semibold">Period</p>
        <div className="flex flex-wrap gap-2">
          {["Today", "This week", "This month"].map((p) => (
            <button key={p} type="button" onClick={() => setPeriod(p)} className={`m-press rounded-full px-4 py-2.5 text-[13.5px] font-semibold ${period === p ? "bg-[#22252A] text-white" : "border border-[#ECE8E0] bg-white"}`}>{p}</button>
          ))}
        </div>
        <p className="text-[13px] font-semibold">Delivery route</p>
        <div className="space-y-2">
          {ROUTES.map((r) => (
            <div key={r} className="flex items-center justify-between rounded-[18px] bg-[#F7F5F1] px-4 py-3">
              <span className="text-[14px] font-semibold">{r}</span>
              <Toggle on={route === r} onChange={(v) => setRoute(v ? r : null)} label={r} />
            </div>
          ))}
        </div>
      </Sheet>
    </Screen>
  );
}
