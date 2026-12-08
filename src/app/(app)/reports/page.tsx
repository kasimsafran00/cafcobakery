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
  const max = 110;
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
                  <span className="flex items-center gap-1.5"><i className="size-2 rounded-[2px] bg-[#2a2c30]" />Cost</span>
                  <span className="flex items-center gap-1.5"><i className="size-2 rounded-[2px] bg-[#2fb36b]" />Profit</span>
                </span>
              }
            />
            <div className="flex min-h-[260px] flex-1 items-end justify-around gap-2 pt-6">
              {data.map((d) => {
                const isBest = d.m === best.m;
                return (
                  <div key={d.m} className="flex h-full flex-1 flex-col items-center justify-end gap-2" title={`${d.m}: revenue ₹${d.revenue}L, cost ₹${d.cost}L, profit ₹${d.profit}L`}>
                    <div className="flex h-full w-full max-w-[84px] items-end justify-center gap-1.5">
                      {(["revenue", "cost", "profit"] as const).map((k) => (
                        <div key={k} className="relative flex h-full w-[20px] items-end">
                          {k === "revenue" && (
                            <span className="absolute left-1/2 -translate-x-1/2 text-[10px] font-medium whitespace-nowrap text-[#6b707a]" style={{ bottom: `calc(${(d[k] / max) * 100}% + 6px)` }}>
                              ₹{d[k]}L
                            </span>
                          )}
                          <div
                            className={cn("fx-col w-full rounded-[5px]", k === "revenue" ? "bg-[#fac02e]" : k === "cost" ? "bg-[#2a2c30]" : "bg-[#2fb36b]")}
                            style={{ height: `${(d[k] / max) * 100}%` }}
                          />
                        </div>
                      ))}
                    </div>
                    <span className={cn("text-[11.5px]", isBest ? "font-bold text-[#171a1f]" : "font-medium text-[#6b707a]")}>{d.m}</span>
                  </div>
                );
              })}
            </div>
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
