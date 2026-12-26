"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "@/components/ui/cn";
import { Bar, Btn, Card, CardHead, Faces, Fact, Lines, Person, Screen, Split, Stat, Status, Table, Tabs, TextLink, Thumb, Trend, Who, muted, usePager } from "@/components/app/kit";
import { CUSTOMERS, findItem, rs, shopTone, slug, units } from "@/lib/demo/app";

const TABS = ["All", "Hotels", "Cafes", "Shops"] as const;


/** Customers (Figma 1545:8218). Pressing a shop shows it on the right. */
export default function Customers() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(CUSTOMERS[0].name);
  const list = usePager(CUSTOMERS.filter((c) => (tab === "All" || `${c.type}s` === tab) && `${c.name} ${c.owner} ${c.area} ${c.phone}`.toLowerCase().includes(q.trim().toLowerCase())), 9, "shops");
  const c = CUSTOMERS.find((x) => x.name === sel)!;

  return (
    <Screen title="Customers" sub="43 shops buy from you, 6 are new" search="Search shops or phone" onSearch={(v) => { setQ(v); list.reset(); }} action={<Btn icon="plus" href="/customers/new">Add customer</Btn>}>
      <Split>
        <div className="flex min-w-0 flex-col gap-4 lg:min-h-0">
          <div className="grid gap-4 sm:grid-cols-3 lg:h-[130px] lg:shrink-0">
            <Stat label="Active customers" value="43" note="+10% this month" visual={<Faces ids={["ravi", "suresh"]} more="+41" />} />
            <Stat label="New this month" value="6" note="2 more than last month" visual={<Trend />} />
            <Stat dark label="Buy on credit" value="18" note="₹86,420 to collect" href="/collections" />
          </div>
          <Card className="flex-1 lg:min-h-0">
            <CardHead title="All shops" right={<><Tabs label="Shops" items={TABS} value={tab} onChange={(t) => { setTab(t); list.reset(); }} /><TextLink href="/customers/import">Bring in a list</TextLink></>} />
            <Table
              cols="minmax(0,1fr) 56px 56px 76px 76px 84px"
              head={["Shop", "Type", "Orders", "Last order", "To pay", "Status"]}
              empty="No shops match."
              rows={list.rows.map((r) => ({
                key: r.name,
                cells: [
                  <button key="n" type="button" onClick={() => setSel(r.name)} aria-pressed={r.name === sel} className={cn("ui-row ui-row-go -mx-2 block w-[calc(100%+16px)] px-2 py-1.5 text-left", r.name === sel && "bg-[#ffefc0]!")}><Who pic={<Person id={r.photo} name={r.name} size={38} />} title={r.name} sub={r.owner} /></button>,
                  r.type, r.orders, r.last, <b key="a">{rs(r.owes)}</b>, <Status key="s" tone={shopTone(r.status)}>{r.status}</Status>,
                ],
              }))}
            />
            {list.foot}
          </Card>
        </div>
        <Card key={c.name} className="ui-scroll fx-page p-3!" label={c.name}>
          <Link href={`/customers/${slug(c.name)}`} className="flex flex-col items-center rounded-[18px] bg-[#ffefc0] p-[22px_16px_18px] text-center transition-colors hover:bg-[#fde8ab]">
            <Person id={c.photo} name={c.name} size={104} ring="white" />
            <span className="mt-4 text-[22px] leading-7 font-bold tracking-[-0.01em]">{c.name}</span>
            <span className="text-[13px] text-[#5e5026]">{c.type} on {c.area}</span>
            <span className="mt-1 text-[13px] font-bold">Owner: {c.owner}</span>
          </Link>
          <div className="flex flex-1 flex-col gap-5 p-3 pt-5">
            <div className="grid grid-cols-3 gap-2"><Fact value={String(c.orders)} label="orders a month" /><Fact value={c.bought} label="bought so far" /><Fact value={c.pays} label="to pay" /></div>
            <div>
              <div className="mb-2 flex justify-between text-[13px]"><b>{rs(c.owes)} to pay</b><span className={muted}>Limit {rs(c.limit)}</span></div>
              <Bar value={(c.owes / c.limit) * 100} color="#fac02e" />
            </div>
            <div>
              <h3 className="mb-3 text-[15px] font-bold">Usual daily order</h3>
              <ul className="flex flex-col gap-3">
                {c.usual.slice(0, 3).map(([n, qty]) => <li key={n}><Who pic={<Thumb id={findItem(n).id} size={40} />} title={n} right={<span className="text-[13px]">{qty} {units(findItem(n), qty)}</span>} /></li>)}
              </ul>
            </div>
            <Lines className="gap-2!" rows={[["Phone", c.phone], ["Deliver at", `${c.time} with ${c.driver.split(" ")[0]}`]]} />
            <div className="mt-auto flex items-center gap-6 pt-2">
              <Btn icon="plus" className="h-11 flex-1" href={`/sales/new?customer=${encodeURIComponent(c.name)}`}>New bill</Btn>
              <TextLink href={`tel:${c.phone.replace(/\s/g, "")}`}>Call</TextLink>
              <TextLink href={`/customers/${slug(c.name)}`}>See bills</TextLink>
            </div>
          </div>
        </Card>
      </Split>
    </Screen>
  );
}
