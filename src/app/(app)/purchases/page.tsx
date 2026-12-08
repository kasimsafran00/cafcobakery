"use client";

import Link from "next/link";

import { slug } from "@/lib/demo/flows";

import { useRouter } from "next/navigation";

import { useMemo, useState } from "react";
import { Icon } from "@/components/app/icons";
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
import { inr } from "@/lib/demo/data";
import { ARRIVING, PURCHASE_ORDERS, SUPPLIER_DUES, type PoStatus } from "@/lib/demo/screens";

const PAGE = 8;
const TONE: Record<PoStatus, Tone> = { DRAFT: "gray", SENT: "blue", ARRIVING: "blue", RECEIVED: "green" };
type Filter = "all" | PoStatus;

export default function PurchasesPage() {
  const router = useRouter();
  const say = useToast();
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [paid] = useState<string[]>([]);

  const rows = useMemo(() => {
    const n = q.trim().toLowerCase();
    return PURCHASE_ORDERS.filter(
      (p) =>
        (filter === "all" || p.status === filter) &&
        (!n || [p.no, p.supplier, p.items].some((v) => v.toLowerCase().includes(n))),
    );
  }, [filter, q]);
  const count = (s: PoStatus) => PURCHASE_ORDERS.filter((p) => p.status === s).length;
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const cur = Math.min(page, pages);
  const shown = rows.slice((cur - 1) * PAGE, cur * PAGE);
  const next = SUPPLIER_DUES.find((d) => d.amount > 0 && !paid.includes(d.name));

  return (
    <Page>
      <PageHeader title="Purchases" sub="Supplier orders and payables" search="Search PO no, supplier, item..." onSearch={(v) => { setQ(v); setPage(1); }} />
      <Main>
        <Toolbar>
          <Tabs
            label="Order status"
            value={filter}
            onChange={(f) => {
              setFilter(f);
              setPage(1);
            }}
            items={[
              { id: "all", label: "All", count: PURCHASE_ORDERS.length },
              { id: "DRAFT", label: "Draft", count: count("DRAFT") },
              { id: "SENT", label: "Sent", count: count("SENT") },
              { id: "ARRIVING", label: "Arriving", count: count("ARRIVING") },
              { id: "RECEIVED", label: "Received", count: count("RECEIVED") },
            ]}
          />
          <Spacer />
          <Button href="/purchases/suppliers">Suppliers</Button>
          <Button icon="plus" variant="primary" href="/purchases/new">
            New purchase order
          </Button>
        </Toolbar>

        <Kpis>
          <Kpi label="Purchase spend" value="₹2,04,500" chip="+6.2%" sub="This month" />
          <Kpi label="Open orders" value="9" sub="2 drafts · 3 sent · 4 arriving" />
          <Kpi label="Arriving this week" value="₹86,400" sub="4 orders by Thursday" />
          <Kpi label="You owe suppliers" value="₹38,200" chip="2 due soon" chipTone="red" sub="5 suppliers" />
        </Kpis>

        <Body>
          <Card>
            <CardHeader title="Purchase orders" sub="Newest first" action={<TextLink onClick={() => say("Purchase orders downloaded")}>Download</TextLink>} />
            <Table
              cols="64px 124px minmax(0,1fr) 72px 92px 90px"
              head={[{ label: "PO" }, { label: "Supplier" }, { label: "Items" }, { label: "Amount", align: "right" }, { label: "Expected", align: "right" }, { label: "Status", align: "right" }]}
            >
              {shown.map((p, i) => (
                <Row key={p.no} last={i === shown.length - 1} onClick={() => router.push(`/purchases/${slug(p.no)}`)}>
                  <span className="font-semibold text-[#171a1f]">{p.no}</span>
                  <span className="truncate">{p.supplier}</span>
                  <span className="truncate">{p.items}</span>
                  <span className="text-right">{inr(p.amount)}</span>
                  <span className="text-right">{p.expected}</span>
                  <span className="justify-self-end">
                    <Chip tone={TONE[p.status]}>{p.status}</Chip>
                  </span>
                </Row>
              ))}
            </Table>
            <Pagination page={cur} pages={pages} onPage={setPage} label={`Showing ${rows.length ? (cur - 1) * PAGE + 1 : 0}–${(cur - 1) * PAGE + shown.length} of ${rows.length} orders`} />
          </Card>

          <Side>
            <Card tone="cream" className="gap-3.5">
              <CardHeader title="Arriving this week" icon="truck" />
              <ul className="flex flex-col gap-3">
                {ARRIVING.map((a) => (
                  <li key={a.day + a.supplier} className="flex items-center gap-3">
                    <span className="w-[50px] shrink-0 rounded-[6px] bg-white py-1 text-center text-[11px] font-semibold text-[#171a1f]">{a.day}</span>
                    <span className="truncate text-[13.5px] font-semibold text-[#171a1f]">{a.supplier}</span>
                    <span className="ml-auto text-[14px] font-bold text-[#04103b]">{inr(a.amount)}</span>
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="lg:flex-1">
              <CardHeader title="Supplier dues" sub="₹38,200 across 5 suppliers" action={<TextLink onClick={() => next && pay(next.name)}>Pay</TextLink>} />
              <ul className="flex flex-col gap-2.5">
                {SUPPLIER_DUES.map((d) => (
                  <li key={d.name} className="flex items-center gap-2.5">
                    <Avatar text={initialsOf(d.name)} />
                    <span className="flex min-w-0 flex-col gap-[3px]">
                      <Link href={`/purchases/suppliers/${slug(d.name)}`} className="truncate text-[13.5px] font-semibold text-[#171a1f] hover:underline">{d.name}</Link>
                      <span className="truncate text-[11.5px] font-medium text-[#6b707a]">{paid.includes(d.name) ? "Paid today" : d.note}</span>
                    </span>
                    <span className="ml-auto text-[14px] font-bold text-[#04103b]">{inr(paid.includes(d.name) ? 0 : d.amount)}</span>
                  </li>
                ))}
              </ul>
              <div className="flex-1" />
              {next ? (
                <Button variant="primary" onClick={() => pay(next.name)} className="w-full">
                  Pay {inr(next.amount)} {next.note.replace("Due", "due")}
                </Button>
              ) : (
                <p className="flex items-center justify-center gap-2 rounded-[12px] bg-[#e7f6ee] py-3 text-[13px] font-semibold text-[#1a8547]">
                  <Icon name="check" className="size-4" /> All supplier dues paid
                </p>
              )}
            </Card>
          </Side>
        </Body>
      </Main>
    </Page>
  );

  function pay(name: string) {
    router.push(`/purchases/pay?supplier=${encodeURIComponent(name)}`);
  }
}
