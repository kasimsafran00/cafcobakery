"use client";

import { useState } from "react";
import { BarChart, Screen, SearchButton, TopBar } from "@/components/mobile/parts";
import { useMobile } from "@/components/mobile/store";
import { Avatar, Card, CardHead, Circle, Icon, IconSq, Pills, Progress, Row, Segment, Sheet } from "@/components/mobile/ui";
import { SALES_PERIODS, TOP_SELLING, inr, type Period } from "@/lib/mobile/data";

const PERIODS: Period[] = ["Today", "Weekly", "Monthly"];
const short = (v: number) => (v >= 100000 ? `₹${(v / 100000).toFixed(1)}L` : `₹${(v / 1000).toFixed(1)}k`);

export default function Sales() {
  const { customers, today } = useMobile();
  const [period, setPeriod] = useState<Period>("Weekly");
  const [custom, setCustom] = useState(false);
  const p = SALES_PERIODS[period];
  const total = period === "Today" ? today.sales : p.total;
  const prev = p.prev;
  const pct = ((total - prev) / prev) * 100;
  const maxV = Math.max(total, prev);
  const bills = customers
    .filter((c) => c.bills.length)
    .map((c) => ({ ...c.bills.reduce((a, b) => (b.daysOld < a.daysOld ? b : a)), c }))
    .sort((a, b) => a.daysOld - b.daysOld)
    .slice(0, 4);

  return (
    <Screen>
      <TopBar title="Sales" actions={<><SearchButton /><Circle icon="more" label="More" href="/m/account" size={46} /></>} />

      <Pills items={[...PERIODS, "Custom"] as const} value={period} icons={{ Custom: "cal" }}
        onChange={(v) => (v === "Custom" ? setCustom(true) : setPeriod(v as Period))} />

      <Card className="space-y-4">
        <CardHead icon="chart" title="Sales performance" sub={p.label} />
        <Segment items={["Daily", "Weekly", "Monthly"] as const} value={period === "Today" ? "Daily" : period}
          onChange={(v) => setPeriod(v === "Daily" ? "Today" : v)} />
        <BarChart key={period} bars={p.bars} fmt={short} />
      </Card>

      <Card className="space-y-4">
        <CardHead icon="receipt" title="Total revenue" sub={p.range} />
        <div className="flex items-center gap-3">
          <span className="text-[34px] leading-none font-bold tracking-[-0.03em]">{inr(total)}</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#22252A] px-2.5 py-1 text-[12px] font-bold text-white">
            <Icon name="trend" size={13} className="text-[#FAC02E]" />{pct >= 0 ? "+" : ""}{pct.toFixed(1)}%
          </span>
        </div>
        <div className="space-y-3 rounded-[22px] border border-[#ECE8E0] bg-[#F7F5F1] p-3.5">
          <div className="space-y-1.5">
            <p className="flex justify-between text-[13px] font-semibold"><span>This {period === "Today" ? "day" : period === "Weekly" ? "week" : "period"}</span><span>{inr(total)}</span></p>
            <Progress value={total / maxV} />
          </div>
          <div className="space-y-1.5">
            <p className="flex justify-between text-[13px] font-semibold text-[#4A4E57]"><span>Previous</span><span>{inr(prev)}</span></p>
            <Progress value={prev / maxV} color="#CFC6B3" />
          </div>
          <p className="text-[12.5px] font-semibold text-[#1A8547]">{total >= prev ? "+" : "−"}{inr(Math.abs(total - prev))} {total >= prev ? "more" : "less"} than last time</p>
        </div>
      </Card>

      <Card className="space-y-3">
        <CardHead icon="trend" title="Top selling" sub="This week" />
        {TOP_SELLING.map((t, i) => (
          <Row key={t.name} num={String(i + 1)} lead={<IconSq icon={t.icon} tone={t.tone} />} title={t.name} sub={t.qty} right={inr(t.value)} highlight={i === 0} />
        ))}
      </Card>

      <Card className="space-y-3">
        <CardHead icon="file" title="Recent bills" sub="Newest first" />
        {bills.map((b) => (
          <Row key={b.no} href={`/m/dues/${b.c.id}`} lead={<Avatar initials={b.c.initials} bg={b.c.bg} size={40} />} title={b.c.name} sub={`${b.no} · ${b.date}`} right={inr(b.amount)} />
        ))}
      </Card>

      <Sheet open={custom} onClose={() => setCustom(false)} title="Custom range" sub="Pick a range to compare">
        {([["Today", "Today, 9 Dec"], ["Weekly", "Last 7 days"], ["Monthly", "Last 7 months"]] as const).map(([k, l]) => (
          <Row key={k} onClick={() => { setPeriod(k); setCustom(false); }} lead={<IconSq icon="cal" tone="amber" />} title={l} sub={SALES_PERIODS[k].range}
            trailing={period === k ? <Icon name="check" size={18} stroke={2.5} /> : undefined} />
        ))}
      </Sheet>
    </Screen>
  );
}
