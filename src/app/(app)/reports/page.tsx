"use client";

import { reportSlug } from "@/lib/demo/flows";

import { ExportDialog, ScheduleDialog } from "@/components/app/dialogs";

import { useRouter } from "next/navigation";

import { useState } from "react";
import { Icon } from "@/components/app/icons";
import { Body, Button, Card, CardHeader, Chip, Main, Page, PageHeader, Side, Spacer, Tabs, Toolbar, useToast } from "@/components/app/kit";
import { cn } from "@/components/ui/cn";
import { REPORT_TILES, REVENUE_COST, SAVED_REPORTS } from "@/lib/demo/screens";

type Range = "month" | "3m" | "6m" | "year";
const SUB: Record<Range, string> = {
  month: "Business performance, November 2026",
  "3m": "Business performance, Sep – Nov 2026",
  "6m": "Business performance, Jun – Nov 2026",
  year: "Business performance, 2026",
};

export default function ReportsPage() {
  const router = useRouter();
  const [sched, setSched] = useState(false);
  const [exp, setExp] = useState(false);
  const say = useToast();
  const [range, setRange] = useState<Range>("6m");
  const [tile, setTile] = useState(REPORT_TILES[0].name);
  const data = range === "month" ? REVENUE_COST.slice(-1) : range === "3m" ? REVENUE_COST.slice(-3) : REVENUE_COST;
  const best = data.reduce((a, b) => (b.profit / b.revenue > a.profit / a.revenue ? b : a));
  const lakh = (v: number) => (v >= 100 ? `₹${(v / 100).toFixed(2)}Cr` : `₹${v}L`);
  const sum = (k: "revenue" | "cost" | "profit") => lakh(data.reduce((s, d) => s + d[k], 0));

  return (
    <Page>
      <ScheduleDialog open={sched} onClose={() => setSched(false)} />
      <ExportDialog open={exp} onClose={() => setExp(false)} what="this report" />
      <PageHeader title="Reports" sub={SUB[range]} search="Search reports..." />
      <Main>
        <Toolbar>
          <Tabs
            label="Report period"
            value={range}
            onChange={setRange}
            items={[
              { id: "month", label: "Last month" },
              { id: "3m", label: "Last 3 months" },
              { id: "6m", label: "Last 6 months" },
              { id: "year", label: "This year" },
            ]}
          />
          <Spacer />
          <Button icon="clock" onClick={() => setSched(true)}>
            Schedule email
          </Button>
          <Button icon="download" variant="primary" onClick={() => setExp(true)}>
            Download PDF
          </Button>
        </Toolbar>

        <div className="grid grid-cols-2 gap-[14px] sm:grid-cols-3 lg:h-[94px] lg:grid-cols-6">
          {REPORT_TILES.map((t) => {
            const on = t.name === tile;
            return (
              <button
                key={t.name}
                type="button"
                onClick={() => {
                  setTile(t.name);
                  router.push(`/reports/${reportSlug(t.name)}`);
                }}
                aria-pressed={on}
                className={cn(
                  "flex flex-col items-start gap-1.5 rounded-[14px] border px-4 py-3 text-left transition",
                  on ? "border-2 border-[#fac02e] bg-[#fffcf2]" : "border-[#ededed] bg-white shadow-[0px_3px_10px_0px_rgba(31,38,51,0.05)] hover:border-[#e0dbcf]",
                )}
              >
                <Icon name="doc" className={cn("size-4", on ? "text-[#97570f]" : "text-[#303030]")} />
                <span className="text-[13px] font-semibold text-[#171a1f]">{t.name}</span>
                <span className="flex items-center gap-1.5">
                  <span className="text-[16px] font-bold text-[#04103b]">{t.value}</span>
                  {t.chip && <span className="text-[10px] font-semibold text-[#1a8547]">{t.chip}</span>}
                </span>
              </button>
            );
          })}
        </div>

        <Body>
          <Card>
            <CardHeader
              title="Revenue vs cost"
              sub="Monthly, in ₹ lakh"
              action={
                <span className="flex gap-3 text-[11.5px] font-medium text-[#6b707a]">
                  <span className="flex items-center gap-1.5"><i className="size-2 rounded-[2px] bg-[#fac02e]" />Revenue</span>
                  <span className="flex items-center gap-1.5"><i className="size-2 rounded-[2px] bg-[#2d2e2f]" />Cost</span>
                  <span className="flex items-center gap-1.5"><i className="size-2 rounded-[2px] bg-[#34b77a]" />Profit</span>
                </span>
              }
            />
            <Columns3D data={data} best={best.m} />
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {[
                ["Revenue", sum("revenue")],
                ["Cost", sum("cost")],
                ["Profit", sum("profit")],
                ["Best month", MONTH[best.m]],
              ].map(([k, v]) => (
                <div key={k} className="rounded-[10px] bg-[#f5f5f5] px-3.5 py-2.5">
                  <p className="text-[11px] font-medium text-[#6b707a]">{k}</p>
                  <p className="mt-0.5 text-[16px] font-bold text-[#04103b]">{v}</p>
                </div>
              ))}
            </div>
          </Card>

          <Side>
            <Card tone="cream" className="gap-3.5">
              <p className="text-[13px] font-medium text-[#797d8c]">Profit margin</p>
              <div className="flex items-center gap-2.5">
                <p className="text-[30px] font-bold text-[#04103b]">24.1%</p>
                <Chip tone="green" size="md">+1.8 pts</Chip>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-[#e6efe9]">
                <div className="fx-bar h-full rounded-full bg-[#2fb36b]" style={{ width: "29%" }} />
              </div>
              <p className="text-[12px] font-medium text-[#6b707a]">Target 25% · best in November (28.2%)</p>
            </Card>
            <Card className="lg:flex-1">
              <CardHeader title="Saved reports" sub="Ready to download" />
              <ul className="flex flex-col gap-3">
                {SAVED_REPORTS.map((r) => (
                  <li key={r.name} className="flex items-center gap-2.5">
                    <span className="grid size-8 shrink-0 place-items-center rounded-[8px] bg-[#fff1d6] text-[#9e6105]">
                      <Icon name="doc" className="size-4" />
                    </span>
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="truncate text-[13px] font-semibold text-[#171a1f]">{r.name}</span>
                      <span className="text-[11.5px] font-medium text-[#6b707a]">{r.meta}</span>
                    </span>
                    <button type="button" aria-label={`Download ${r.name}`} onClick={() => say(`${r.name} downloaded`)} className="ml-auto rounded-[8px] p-1.5 text-[#171a1f] hover:bg-[#f7f7fa]">
                      <Icon name="download" className="size-[18px]" />
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          </Side>
        </Body>
      </Main>
    </Page>
  );
}

const MONTH: Record<string, string> = { Jun: "June", Jul: "July", Aug: "August", Sep: "September", Oct: "October", Nov: "November", Dec: "December" };

/* 3D stacked columns (Figma "Desktop • Mobile card colours" Reports): cost block with profit on top, revenue pill above. */
type RC = { m: string; revenue: number; cost: number; profit: number };
function Columns3D({ data, best }: { data: RC[]; best: string }) {
  const W = 706, H = 549, base = 478, k = 3.25, dx = 26, dy = 13, fw = 58;
  const left = 76, span = 610, slot = span / data.length;
  return (
    <div className="relative min-h-[260px] flex-1">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax meet" className="absolute inset-0 h-full w-full" role="img" aria-label="Revenue, cost and profit by month">
        <defs>
          <linearGradient id="rc-cost" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3c3d40" /><stop offset="1" stopColor="#26272a" /></linearGradient>
          <linearGradient id="rc-profit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4cc98d" /><stop offset="1" stopColor="#2fa86f" /></linearGradient>
          <filter id="rc-blur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="4" /></filter>
        </defs>
        <path d={`M44 490 L680 490 L712 459 L76 459 Z`} fill="#f7f5f1" />
        <rect x="44" y="490" width="636" height="6" fill="#ece8e0" />
        {[25, 50, 75, 100].map((v) => {
          const y = base - dy - v * k;
          return (
            <g key={v}>
              <line x1={left} x2={left + span} y1={y} y2={y} stroke="#e4dfd5" strokeDasharray="4 5" />
              <text x="0" y={y + 4} fontSize="11" fontWeight="500" fill="#6b6f78">₹{v}L</text>
            </g>
          );
        })}
        {data.map((d, i) => {
          const x = left + slot * i + (slot - fw - dx) / 2 + 4;
          const ch = d.cost * k, ph = d.profit * k;
          const cTop = base - ch, pTop = cTop - ph;
          const isBest = d.m === best;
          const label = `₹${d.revenue}L`;
          const lw = label.length * 7.2 + 18, lh = isBest ? 24 : 23;
          const cx = x + (fw + dx) / 2;
          return (
            <g key={d.m}>
              <title>{`${d.m}: revenue ₹${d.revenue}L, cost ₹${d.cost}L, profit ₹${d.profit}L`}</title>
              <path d={`M${x + 4} ${base + 1} L${x + 98} ${base - 14} L${x + 106} ${base - 8} L${x + 12} ${base + 7} Z`} fill="#222529" opacity="0.16" filter="url(#rc-blur)" />
              <g className="fx-col" style={{ animationDelay: `${i * 70}ms` }}>
                <rect x={x} y={cTop} width={fw} height={ch} fill="url(#rc-cost)" />
                <path d={`M${x + fw} ${base} L${x + fw + dx} ${base - dy} L${x + fw + dx} ${cTop - dy} L${x + fw} ${cTop} Z`} fill="#18191b" />
                <rect x={x} y={pTop} width={fw} height={ph} fill="url(#rc-profit)" />
                <path d={`M${x + fw} ${cTop} L${x + fw + dx} ${cTop - dy} L${x + fw + dx} ${pTop - dy} L${x + fw} ${pTop} Z`} fill="#22895a" />
                <path d={`M${x} ${pTop} L${x + dx} ${pTop - dy} L${x + fw + dx} ${pTop - dy} L${x + fw} ${pTop} Z`} fill="#8be0b6" />
              </g>
              <g className="fx-fade">
                <rect x={cx - lw / 2} y={pTop - dy - 10 - lh} width={lw} height={lh} rx={lh / 2} fill={isBest ? "#fac02e" : "#fff1c9"} />
                <text x={cx} y={pTop - dy - 10 - lh / 2 + 4.5} textAnchor="middle" fontSize={isBest ? 13 : 12} fontWeight="600" fill="#171a1f">{label}</text>
              </g>
              <text x={x + fw / 2 + 0} y={base + 38} textAnchor="middle" fontSize="13" fontWeight={isBest ? 700 : 500} fill={isBest ? "#171a1f" : "#4a4f57"}>{d.m}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
