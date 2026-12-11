"use client";

import { ReminderDialog } from "@/components/app/dialogs";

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
} from "@/components/app/kit";
import { inr } from "@/lib/demo/data";
import { OWING, PROMISED_TODAY, RECENT_PAYMENTS } from "@/lib/demo/screens";

type Filter = "all" | "overdue" | "week" | "paid";

export default function CollectionsPage() {
  const router = useRouter();
  const [remind, setRemind] = useState<{ to: string; amount: string; names: string[] } | null>(null);
  const say = useToast();
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const [paid] = useState<string[]>([]);
  const [reminded, setReminded] = useState<string[]>([]);

  const rows = useMemo(() => {
    const n = q.trim().toLowerCase();
    return OWING.filter(
      (o) =>
        !paid.includes(o.name) &&
        (filter === "all" || (filter === "overdue" ? o.overdue : filter === "week" ? !o.overdue : false)) &&
        (!n || o.name.toLowerCase().includes(n)),
    );
  }, [filter, q, paid]);
  const payments = [
    ...OWING.filter((o) => paid.includes(o.name)).map((o) => ({ name: o.name, note: "Recorded · today", amount: o.amount })),
    ...RECENT_PAYMENTS,
  ].slice(0, 5);

  return (
    <Page>
      <ReminderDialog open={!!remind} onClose={() => setRemind(null)} to={remind?.to ?? ""} amount={remind?.amount ?? ""} onSent={() => remind && setReminded((r) => [...r, ...remind.names])} />
      <PageHeader title="Collections" sub="₹86,420 to collect from 18 customers" search="Search customer or bill no..." onSearch={setQ} />
      <Main>
        <Toolbar>
          <Tabs
            label="Collections filter"
            value={filter}
            onChange={setFilter}
            items={[
              { id: "all", label: "All", count: 18 },
              { id: "overdue", label: "Overdue", count: 5 },
              { id: "week", label: "Due this week", count: 7 },
              { id: "paid", label: "Paid this week", count: 14 },
            ]}
          />
          <Spacer />
          <Button icon="chat" onClick={() => setRemind({ to: "overdue customers", amount: "₹32,600", names: OWING.filter((o) => o.overdue).map((o) => o.name) })}>
            Remind all overdue
          </Button>
          <Button icon="check" variant="primary" href="/collections/record">
            Record payment
          </Button>
        </Toolbar>

        <div className="grid gap-[14px] lg:h-[143px] lg:grid-cols-[530fr_281fr_281fr]">
          <div className="flex flex-col justify-center gap-2 rounded-[16px] bg-[linear-gradient(143deg,#ffe18c_0%,#fff7e3_100%)] px-5 py-[18px]">
            <div className="flex items-center justify-between">
              <p className="text-[14px] font-medium text-[#797d8c]">Total outstanding</p>
              <Chip tone="red" size="md">₹32,600 overdue</Chip>
            </div>
            <p className="text-[28px] font-bold text-[#04103b]">₹86,420</p>
            <div className="flex h-2 shrink-0 gap-1">
              <span className="fx-bar rounded-full bg-[#2fb36b]" style={{ flex: 9250 }} />
              <span className="fx-bar rounded-full bg-[#f5a524]" style={{ flex: 44570 }} />
              <span className="fx-bar rounded-full bg-[#e5484d]" style={{ flex: 32600 }} />
            </div>
            <div className="flex flex-wrap gap-x-5 text-[11.5px] font-medium text-[#6b707a]">
              <span className="flex items-center gap-1.5"><i className="size-1.5 rounded-full bg-[#2fb36b]" />Due today <b className="text-[#171a1f]">₹9,250</b></span>
              <span className="flex items-center gap-1.5"><i className="size-1.5 rounded-full bg-[#f5a524]" />1–7 days <b className="text-[#171a1f]">₹44,570</b></span>
              <span className="flex items-center gap-1.5"><i className="size-1.5 rounded-full bg-[#e5484d]" />8+ days late <b className="text-[#171a1f]">₹32,600</b></span>
            </div>
          </div>
          <Kpi label="Collected this week" value="₹1,24,300" chip="+9.4%" sub="14 payments" />
          <Kpi label="Promised today" value="₹23,850" sub="3 customers" />
        </div>

        <Body>
          <Card>
            <CardHeader title="Customers who owe" sub="Oldest due first" action={<TextLink onClick={() => say("Dues list downloaded")}>Download</TextLink>} />
            <Table
              cols="minmax(0,1fr) 44px 100px 84px 84px 150px"
              head={[{ label: "Customer" }, { label: "Bills", align: "right" }, { label: "Oldest", align: "right" }, { label: "Amount", align: "right" }, { label: "Status", align: "center" }, { label: "" }]}
            >
              {filter === "paid"
                ? payments.map((p, i) => (
                    <Row key={p.name + i} last={i === payments.length - 1}>
                      <span className="font-semibold text-[#171a1f]">{p.name}</span>
                      <span />
                      <span className="text-right">{p.note}</span>
                      <span className="text-right">{inr(p.amount)}</span>
                      <span className="justify-self-center"><Chip tone="green">PAID</Chip></span>
                      <span />
                    </Row>
                  ))
                : rows.map((o, i) => (
                    <Row key={o.name} highlight={i === 0 && o.overdue} last={i === rows.length - 1} className="py-[9px]">
                      <span className="flex min-w-0 items-center gap-2.5">
                        <Avatar text={initialsOf(o.name)} size={30} />
                        <span className="flex min-w-0 flex-col gap-0.5">
                          <span className="truncate font-semibold text-[#171a1f]">{o.name}</span>
                          <span className="text-[11.5px] text-[#6b707a]">{o.area}</span>
                        </span>
                      </span>
                      <span className="text-right">{o.bills}</span>
                      <span className="text-right">{o.oldest}</span>
                      <span className="text-right">{inr(o.amount)}</span>
                      <span className="justify-self-center"><Chip tone={o.overdue ? "red" : "amber"}>{o.status}</Chip></span>
                      <span className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setRemind({ to: o.name, amount: inr(o.amount), names: [o.name] })}
                          className="rounded-[8px] border border-[#cfcfcf] bg-white px-2.5 py-1.5 text-[12px] font-semibold text-[#171a1f] hover:bg-[#f7f7fa]"
                        >
                          {reminded.includes(o.name) ? "Sent" : "Remind"}
                        </button>
                        <button
                          type="button"
                          onClick={() => router.push(`/collections/record?customer=${encodeURIComponent(o.name)}`)}
                          className="rounded-[8px] bg-[#fac02e] px-2.5 py-1.5 text-[12px] font-semibold text-[#171a1f] hover:brightness-[1.03]"
                        >
                          Got paid
                        </button>
                      </span>
                    </Row>
                  ))}
              {filter !== "paid" && rows.length === 0 && <p className="px-[14px] py-6 text-sm text-[#6b707a]">Nothing to collect here.</p>}
            </Table>
            <Pagination page={1} pages={3} onPage={(p) => p !== 1 && say("Sample data shows the first 6 customers")} label={`Showing 1–${filter === "paid" ? payments.length : rows.length} of 18 customers`} />
          </Card>

          <Side>
            <Card>
              <CardHeader title="Promised today" sub="Collect on the delivery round" />
              <ul className="flex flex-col gap-3">
                {PROMISED_TODAY.map((p) => (
                  <li key={p.name} className="flex items-center gap-2.5">
                    <Avatar text={initialsOf(p.name)} size={32} />
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="truncate text-[13.5px] font-semibold text-[#171a1f]">{p.name}</span>
                      <span className="truncate text-[11.5px] font-medium text-[#6b707a]">{p.note}</span>
                    </span>
                    <span className="ml-auto text-[14px] font-bold text-[#04103b]">{inr(p.amount)}</span>
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="lg:flex-1">
              <CardHeader title="Recent payments" sub="Last 3 days" action={<TextLink href="/collections/history">See all</TextLink>} />
              <ul className="flex flex-col gap-3">
                {payments.map((p, i) => (
                  <li key={p.name + i} className="flex items-center gap-2.5">
                    <span className="grid size-8 shrink-0 place-items-center rounded-[8px] bg-[#e7f6ee] text-[#1a8547]">
                      <Icon name="check" className="size-4" />
                    </span>
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="truncate text-[13.5px] font-semibold text-[#171a1f]">{p.name}</span>
                      <span className="text-[11.5px] font-medium text-[#6b707a]">{p.note}</span>
                    </span>
                    <span className="ml-auto text-[14px] font-bold text-[#1a8547]">+ {inr(p.amount)}</span>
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
