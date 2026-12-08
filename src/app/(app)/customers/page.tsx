"use client";

import { slug } from "@/lib/demo/flows";

import Link from "next/link";

import { useMemo, useState } from "react";
import { Icon } from "@/components/app/icons";
import {
  Avatar,
  Body,
  Button,
  Card,
  Chip,
  CardHeader,
  Kpi,
  Kpis,
  Main,
  Page,
  PageHeader,
  Pagination,
  Row,
  Spacer,
  Table,
  Tabs,
  TextLink,
  Toolbar,
  initialsOf,
  useToast,
} from "@/components/app/kit";
import { inr } from "@/lib/demo/data";
import { CUSTOMERS, type CustomerType } from "@/lib/demo/screens";

type Filter = "all" | CustomerType;
/** Design counts for the whole customer base (the table shows the top 8). */
const TOTALS = { all: 43, Hotel: 9, Café: 12, Retail: 22 };

export default function CustomersPage() {
  const say = useToast();
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState(CUSTOMERS[0].name);

  const rows = useMemo(() => {
    const n = q.trim().toLowerCase();
    return CUSTOMERS.filter((c) => (filter === "all" || c.type === filter) && (!n || `${c.name} ${c.area} ${c.phone}`.toLowerCase().includes(n)));
  }, [filter, q]);
  const c = CUSTOMERS.find((x) => x.name === picked) ?? CUSTOMERS[0];
  const used = Math.min(1, c.balance / c.creditLimit);

  return (
    <Page>
      <PageHeader title="Customers" sub="43 active wholesale buyers" search="Search customer, phone, area..." onSearch={setQ} />
      <Main>
        <Toolbar>
          <Tabs
            label="Customer type"
            value={filter}
            onChange={setFilter}
            items={[
              { id: "all", label: "All", count: TOTALS.all },
              { id: "Hotel", label: "Hotels", count: TOTALS.Hotel },
              { id: "Café", label: "Cafés", count: TOTALS.Café },
              { id: "Retail", label: "Retail", count: TOTALS.Retail },
            ]}
          />
          <Spacer />
          <Button icon="download" href="/customers/import">
            Import
          </Button>
          <Button icon="plus" variant="primary" href="/customers/new">
            Add customer
          </Button>
        </Toolbar>

        <Kpis>
          <Kpi label="Active customers" value="43" chip="+10%" sub="This month" />
          <Kpi label="New this month" value="6" chip="+2" sub="vs November" />
          <Kpi label="Buying on credit" value="18" sub="₹86,420 owed" />
          <Kpi label="Average order" value="₹5,920" chip="+3.1%" sub="per order" />
        </Kpis>

        <Body>
          <Card>
            <CardHeader title="Customer list" sub="Sorted by orders this month" action={<TextLink onClick={() => say("Customer list downloaded")}>Download</TextLink>} />
            <Table
              cols="minmax(0,1fr) 110px 60px 100px 100px 120px"
              head={[{ label: "Customer" }, { label: "Type" }, { label: "Orders", align: "right" }, { label: "Last order", align: "right" }, { label: "Balance", align: "right" }, { label: "Status", align: "right" }]}
            >
              {rows.map((r, i) => (
                <Row key={r.name} highlight={r.name === picked} last={i === rows.length - 1} onClick={() => setPicked(r.name)} className="py-[9px]">
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Avatar text={initialsOf(r.name)} size={30} />
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="truncate font-semibold text-[#171a1f]">{r.name}</span>
                      <span className="text-[11.5px] text-[#6b707a]">{r.area}</span>
                    </span>
                  </span>
                  <span>{r.type}</span>
                  <span className="text-right">{r.orders}</span>
                  <span className="text-right">{r.last}</span>
                  <span className="text-right">{inr(r.balance)}</span>
                  <span className="justify-self-end">
                    <Chip tone={r.status === "ACTIVE" ? "green" : "red"}>{r.status}</Chip>
                  </span>
                </Row>
              ))}
              {rows.length === 0 && <p className="px-[14px] py-6 text-sm text-[#6b707a]">No customers match.</p>}
            </Table>
            <Pagination page={1} pages={6} onPage={(p) => p !== 1 && say("Sample data shows the top 8 customers")} label={`Showing 1–${rows.length} of ${filter === "all" ? 43 : TOTALS[filter]} customers`} />
          </Card>

          <Card tone="cream" className="gap-4">
            <div className="flex items-start gap-3">
              <Avatar text={initialsOf(c.name)} size={48} />
              <div className="min-w-0">
                <h2 className="truncate text-[19px] font-bold text-[#171a1f]"><Link href={`/customers/${slug(c.name)}`} className="hover:underline">{c.name}</Link></h2>
                <p className="mt-1 truncate text-[12px] font-medium text-[#6b707a]">
                  {c.type} · {c.area}, Calicut
                </p>
              </div>
              <span className="ml-auto">
                <Chip tone={c.status === "ACTIVE" ? "green" : "red"}>{c.status}</Chip>
              </span>
            </div>
            <ul className="flex flex-col gap-2 text-[13px] font-medium text-[#303030]">
              <li className="flex items-center gap-2"><Icon name="phone" className="size-4" />{c.phone}</li>
              <li className="flex items-center gap-2"><Icon name="pin" className="size-4" />{c.delivery}</li>
              <li className="flex items-center gap-2"><Icon name="clock" className="size-4" />{c.since}</li>
            </ul>
            <div className="grid grid-cols-3 gap-2">
              {[["Orders / month", String(c.orders)], ["Lifetime", c.lifetime], ["Pays in", c.paysIn]].map(([k, v]) => (
                <div key={k} className="rounded-[10px] bg-white px-2.5 py-2">
                  <p className="text-[11px] font-medium text-[#6b707a]">{k}</p>
                  <p className="mt-0.5 truncate text-[15px] font-bold text-[#04103b]">{v}</p>
                </div>
              ))}
            </div>
            <div>
              <div className="flex justify-between text-[12px] font-medium">
                <span className="text-[#6b707a]">Credit used</span>
                <span className="font-semibold text-[#171a1f]">
                  {inr(c.balance)} of {inr(c.creditLimit)}
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#efe3c2]">
                <div className="fx-bar h-full rounded-full bg-[#fac02e]" style={{ width: `${used * 100}%` }} />
              </div>
            </div>
            <div>
              <p className="text-[13px] font-bold text-[#171a1f]">Usual daily order</p>
              <ul className="mt-2 flex flex-col gap-1.5 text-[12.5px] font-medium text-[#303030]">
                {c.usual.map((u) => (
                  <li key={u.item} className="flex justify-between">
                    <span>{u.item}</span>
                    <span className="font-semibold text-[#171a1f]">{u.qty}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-auto grid grid-cols-2 gap-2.5">
              <Button icon="phone" href={`tel:${c.phone.replace(/\s/g, "")}`}>
                Call
              </Button>
              <Button icon="plus" variant="primary" href={`/sales/new?customer=${encodeURIComponent(c.name)}`}>
                New bill
              </Button>
            </div>
          </Card>
        </Body>
      </Main>
    </Page>
  );
}
