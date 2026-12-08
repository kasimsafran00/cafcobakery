"use client";

import { slug } from "@/lib/demo/flows";

import { ExportDialog } from "@/components/app/dialogs";

import { useRouter } from "next/navigation";

import { useMemo, useState } from "react";
import {
  Avatar,
  Body,
  Button,
  Card,
  CardHeader,
  Chip,
  Kpi,
  Kpis,
  Main,
  Page,
  PageHeader,
  Pagination,
  Row,
  Side,
  Spacer,
  Table,
  Tabs,
  TextLink,
  Toolbar,
  initialsOf,
  useToast,
  type Tone,
} from "@/components/app/kit";
import { cn } from "@/components/ui/cn";
import { inr } from "@/lib/demo/data";
import { BILLS_WEEK, DAILY_SALES, TOP_CUSTOMERS, type BillStatus } from "@/lib/demo/screens";

const PAGE = 8;
const TONE: Record<BillStatus, Tone> = { PAID: "green", DUE: "amber", OVERDUE: "red" };
type Range = "today" | "week" | "month" | "custom";
type Filter = "all" | BillStatus;

export default function SalesPage() {
  const router = useRouter();
  const [exp, setExp] = useState(false);
  const say = useToast();
  const [range, setRange] = useState<Range>("week");
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  const rows = useMemo(() => {
    const n = q.trim().toLowerCase();
    return BILLS_WEEK.filter(
      (b) => (filter === "all" || b.status === filter) && (!n || b.no.toLowerCase().includes(n) || b.customer.toLowerCase().includes(n)),
    );
  }, [filter, q]);
  const count = (s: BillStatus) => BILLS_WEEK.filter((b) => b.status === s).length;
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const cur = Math.min(page, pages);
  const shown = rows.slice((cur - 1) * PAGE, cur * PAGE);

  return (
    <Page>
      <ExportDialog open={exp} onClose={() => setExp(false)} what="this week's bills" format="CSV" onCsv={() => exportCsv(rows)} />
      <PageHeader title="Sales & bills" sub={`${BILLS_WEEK.length} bills this week  ·  ₹16,84,300 billed`} search="Search bill no, customer, product..." onSearch={(v) => { setQ(v); setPage(1); }} />
      <Main>
        <Toolbar>
          <Tabs
            label="Period"
            value={range}
            onChange={(r) => {
              setRange(r);
              if (r !== "week") say("Showing this week's sample bills");
            }}
            items={[
              { id: "today", label: "Today" },
              { id: "week", label: "This week" },
              { id: "month", label: "This month" },
              { id: "custom", label: "Custom" },
            ]}
          />
          <Spacer />
          <Button icon="download" onClick={() => setExp(true)}>
            Export
          </Button>
          <Button icon="plus" variant="primary" href="/sales/new">
            New bill
          </Button>
        </Toolbar>

        <Kpis>
          <Kpi label="Sales this week" value="₹16,84,300" chip="+11.2%" sub="vs last week" />
          <Kpi label="Bills raised" value="214" chip="+6.0%" sub="46 today" />
          <Kpi label="Average bill" value="₹7,870" chip="+4.8%" sub="per bill" />
          <Kpi label="Unpaid bills" value="₹86,420" chip="12 overdue" chipTone="red" sub="26 bills due" />
        </Kpis>

        <Body>
          <Card>
            <CardHeader
              title="Bills"
              sub="Showing this week · newest first"
              action={
                <Tabs
                  label="Bill status"
                  value={filter}
                  onChange={(f) => {
                    setFilter(f);
                    setPage(1);
                  }}
                  items={[
                    { id: "all", label: "All", count: BILLS_WEEK.length },
                    { id: "PAID", label: "Paid", count: count("PAID") },
                    { id: "DUE", label: "Due", count: count("DUE") },
                    { id: "OVERDUE", label: "Overdue", count: count("OVERDUE") },
                  ]}
                />
              }
            />
            <Table
              cols="minmax(76px,1fr) 165px 145px 76px 96px 96px"
              head={[{ label: "Bill" }, { label: "Customer" }, { label: "Date" }, { label: "Items" }, { label: "Amount", align: "right" }, { label: "Status", align: "right" }]}
            >
              {shown.map((b, i) => (
                <Row key={b.no} highlight={b.status === "DUE" && i === 1} last={i === shown.length - 1} onClick={() => router.push(`/sales/${slug(b.no)}`)}>
                  <span className="font-semibold text-[#171a1f]">{b.no}</span>
                  <span className="truncate">{b.customer}</span>
                  <span className="whitespace-nowrap">{b.date}</span>
                  <span>{b.items} items</span>
                  <span className="text-right">{inr(b.amount)}</span>
                  <span className="justify-self-end">
                    <Chip tone={TONE[b.status]}>{b.status}</Chip>
                  </span>
                </Row>
              ))}
              {shown.length === 0 && <p className="px-[14px] py-6 text-sm text-[#6b707a]">No bills match.</p>}
            </Table>
            <Pagination page={cur} pages={pages} onPage={setPage} label={`Showing ${rows.length ? (cur - 1) * PAGE + 1 : 0}–${(cur - 1) * PAGE + shown.length} of ${rows.length} bills`} />
          </Card>

          <Side>
            <Card>
              <CardHeader title="Daily sales" sub="Mon – Sun" />
              <div className="flex h-[140px] items-end justify-between pt-2">
                {DAILY_SALES.map((d, i) => {
                  const today = i === DAILY_SALES.length - 1;
                  return (
                    <div key={i} className="flex flex-col items-center gap-1.5">
                      <div className={cn("fx-col w-7 rounded-[8px]", today ? "bg-[#fac02e]" : "bg-[#f1e6c8]")} style={{ height: d.h }} />
                      <span className={cn("text-[11px]", today ? "font-bold text-[#171a1f]" : "font-medium text-[#6b707a]")}>{d.d}</span>
                    </div>
                  );
                })}
              </div>
            </Card>
            <Card className="gap-2.5 lg:flex-1">
              <CardHeader title="Top customers" sub="By billing this week" action={<TextLink href="/customers">View all</TextLink>} />
              <ul className="flex flex-col gap-2.5">
                {TOP_CUSTOMERS.map((c) => (
                  <li key={c.name} className="flex items-center gap-2.5">
                    <Avatar text={initialsOf(c.name)} />
                    <span className="flex min-w-0 flex-col gap-[3px]">
                      <span className="truncate text-[13.5px] font-semibold text-[#171a1f]">{c.name}</span>
                      <span className="text-[11.5px] font-medium text-[#6b707a]">{c.bills} bills</span>
                    </span>
                    <span className="ml-auto text-[14px] font-bold text-[#04103b]">{inr(c.amount)}</span>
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

function exportCsv(rows: typeof BILLS_WEEK) {
  const head = "bill,customer,date,items,amount,status";
  const body = rows.map((b) => [b.no, b.customer, b.date, b.items, b.amount, b.status].map((v) => `"${v}"`).join(","));
  const url = URL.createObjectURL(new Blob([[head, ...body].join("\n")], { type: "text/csv" }));
  Object.assign(document.createElement("a"), { href: url, download: "cafco-bills.csv" }).click();
  URL.revokeObjectURL(url);
}
