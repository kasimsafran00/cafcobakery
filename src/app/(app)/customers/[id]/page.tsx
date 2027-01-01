"use client";

import { notFound, useParams } from "next/navigation";
import { useState } from "react";
import { Bar, Btn, Card, CardHead, Fact, Foot, Person, Screen, Split, Status, Table, Tabs, TextLink, Thumb, Who, muted, usePager } from "@/components/app/kit";
import { BILLS, CUSTOMERS, findItem, openBills, orderValue, rs, slug, units } from "@/lib/demo/app";

type Row = { no: string; date: string; items: number; amount: number; state: string };

/** Customer details (Figma 1566:10020). */
export default function CustomerPage() {
  const { id } = useParams<{ id: string }>();
  const c = CUSTOMERS.find((x) => slug(x.name) === id);
  const [tab, setTab] = useState<"All" | "To pay" | "Paid">("All");
  if (!c) notFound();
  const open = openBills(c.name);
  const rows: Row[] =
    c.name === "Hill Palace"
      ? [
          { no: "BIL-1049", date: "Today, 12:10 PM", items: 64, amount: 12780, state: "Paid" },
          { no: "BIL-1041", date: "22 Dec, 10:45 AM", items: 51, amount: 8200, state: "Due in 3 days" },
          { no: "BIL-1033", date: "21 Dec, 10:40 AM", items: 46, amount: 7400, state: "Due in 5 days" },
          { no: "BIL-1026", date: "20 Dec, 10:50 AM", items: 38, amount: 5800, state: "Due in 6 days" },
          { no: "BIL-1018", date: "19 Dec, 10:42 AM", items: 55, amount: 9960, state: "Paid" },
          { no: "BIL-1007", date: "18 Dec, 10:38 AM", items: 49, amount: 9100, state: "Paid" },
          { no: "BIL-0996", date: "17 Dec, 10:51 AM", items: 60, amount: 10960, state: "Paid" },
        ]
      : [
          ...open.map((b) => ({ no: b.no, date: b.note.split(",")[0].replace("24 Dec", "Today"), items: BILLS.find((x) => x.no === b.no)?.items ?? 40, amount: b.amount, state: b.note.split(", ")[1].replace(/^./, (x) => x.toUpperCase()) })),
          ...BILLS.filter((b) => b.shop === c.name && !open.some((o) => o.no === b.no)).map((b) => ({ no: b.no, date: b.time.includes(",") ? b.time : `Today, ${b.time}`, items: b.items, amount: b.amount, state: "Paid" })),
        ];
  const list = usePager(rows.filter((r) => tab === "All" || (tab === "Paid") === (r.state === "Paid")), 7, "bills");
  const phone = c.phone.replace(/\D/g, "");
  const bill = `/sales/new?customer=${encodeURIComponent(c.name)}`;
  const back = `&from=/customers/${id}`;

  return (
    <Screen title={c.name} sub={`${c.type} on ${c.area}`} back="/customers" action={<Btn icon="plus" href={bill}>New bill</Btn>}>
      <Split className="lg:h-[236px] lg:flex-none">
        <Card tone="yellow" className="flex-row! flex-wrap items-center gap-7 px-7! sm:flex-nowrap">
          <Person id={c.photo} name={c.name} size={168} ring="white" />
          <div className="flex min-w-0 flex-1 basis-full flex-col gap-5 sm:basis-0">
            <div><h2 className="text-[27px] leading-[34px] font-bold tracking-[-0.01em]">{c.owner}</h2><p className={`text-[15px] ${muted}`}>Owner, buying from you since {c.since}</p></div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4"><Fact value={String(c.orders)} label="orders a month" /><Fact value={c.bought} label="bought so far" /><Fact value={c.pays} label="to pay" /><Fact value={c.time} label={`delivery with ${c.driver.split(" ")[0]}`} /></div>
            <div className="flex flex-wrap gap-6"><TextLink href={`tel:+${phone}`}>Call {c.phone}</TextLink><TextLink href={`https://wa.me/${phone}`}>WhatsApp</TextLink><TextLink href={`/customers/new?edit=${encodeURIComponent(c.name)}`}>Edit</TextLink></div>
          </div>
        </Card>
        <Card tone="dark">
          <h2 className="text-[17px] font-bold">To pay</h2>
          <p className="mb-3 text-[44px] leading-[52px] font-black tracking-[-0.03em]">{rs(c.owes)}</p>
          <Bar value={(c.owes / c.limit) * 100} color="#fac02e" track="#34363b" />
          <div className={`mt-2.5 flex justify-between text-[15px] ${muted}`}><span>{open.length} {open.length === 1 ? "bill" : "bills"}</span><span>Limit {rs(c.limit)}</span></div>
          <Foot>{c.owes ? <Btn tone="yellow" href={`/collections/record?customer=${encodeURIComponent(c.name)}${back}`}>Add payment</Btn> : <Btn tone="yellow" href={bill}>New bill</Btn>}</Foot>
        </Card>
      </Split>
      <Split>
        <Card className="lg:min-h-0">
          <CardHead title="Bills" right={<Tabs label="Bills" items={["All", "To pay", "Paid"] as const} value={tab} onChange={(t) => { setTab(t); list.reset(); }} />} />
          <Table
            cols="minmax(0,1fr) 150px 60px 90px 130px"
            head={["Bill", "Date", "Items", "Amount", "Status"]}
            empty="No bills here."
            rows={list.rows.map((b) => ({ key: b.no, href: BILLS.some((x) => x.no === b.no) ? `/sales/${slug(b.no)}` : undefined, cells: [<b key="n">{b.no}</b>, b.date, b.items, <b key="a">{rs(b.amount)}</b>, <Status key="s" tone={b.state === "Paid" ? "green" : /late|today/i.test(b.state) ? "red" : "yellow"}>{b.state}</Status>] }))}
          />
          {list.foot}
        </Card>
        <Card className="ui-scroll">
          <CardHead title="Usual daily order" right={<TextLink href={bill}>Edit</TextLink>} />
          <ul className="mt-2 flex flex-col divide-y divide-[#ece9e2]">
            {c.usual.map(([n, q]) => <li key={n} className="py-3.5"><Who pic={<Thumb id={findItem(n).id} size={50} />} title={n} sub={`${q} ${units(findItem(n), q)}`} right={<b className="text-[16px]">{rs(q * findItem(n).sell)}</b>} /></li>)}
          </ul>
          <div className="mt-auto flex items-baseline justify-between pt-4"><span className={`text-[15px] ${muted}`}>Each day</span><b className="text-[27px]">{rs(orderValue(c.usual))}</b></div>
          <div className="[&>div]:mt-0"><Foot><Btn href={bill}>Send this order</Btn></Foot></div>
        </Card>
      </Split>
    </Screen>
  );
}
