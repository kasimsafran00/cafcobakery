"use client";

import Link from "next/link";
import { useState } from "react";
import { Dialog } from "@/components/app/dialogs";
import { Btn, Card, CardHead, Foot, More, Screen, Split, Stat, Status, Table, Tabs, TextLink, Thumb, Trend, Who, muted, usePager, useToast } from "@/components/app/kit";
import { SUPPLIERS, findItem, orderTone, rs, slug } from "@/lib/demo/app";
import { setOrders, total, useOrders } from "@/lib/demo/orders";

const TABS = ["All", "To approve", "On the way", "Received"] as const;

/** Purchases (Figma 1544:8148). */
export default function Purchases() {
  const say = useToast();
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  const [q, setQ] = useState("");
  const [seeing, setSeeing] = useState(false);
  const { orders, waiting, approved } = useOrders();
  const coming = orders.filter((o) => o.status === "On the way");
  const ok = !waiting.length;
  const card = ok ? approved : waiting;
  const count = (n: number) => `${n} ${n === 1 ? "order" : "orders"}`;
  const list = usePager(orders.filter((o) => (tab === "All" || o.status === tab) && `${o.no} ${o.title} ${o.supplier}`.toLowerCase().includes(q.trim().toLowerCase())), 9, "orders");

  return (
    <Screen title="Purchases" sub={ok ? `${count(coming.length)} on the way` : `${count(waiting.length)} ${waiting.length === 1 ? "needs" : "need"} your OK, ${coming.length} on the way`} search="Search orders or suppliers" onSearch={(v) => { setQ(v); list.reset(); }} action={<Btn icon="plus" href="/purchases/new">New order</Btn>}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:h-[130px] lg:shrink-0 lg:grid-cols-4">
        <Stat label="Purchase spend" value="₹2.04L" note="+6.2% vs last month" visual={<Trend shape="wave" color="#26282c" />} />
        <Stat label="Open orders" value={String(waiting.length + coming.length)} note={ok ? "All on the way" : `${waiting.length} to approve, ${coming.length} coming`} />
        <Stat label="On the way" value={rs(total(coming))} note={count(coming.length)} visual={<div className="flex -space-x-2">{["butter-cookies", "rusk", "croissants"].map((i) => <Thumb key={i} id={i} size={30} className="rounded-full! ring-3 ring-white" />)}</div>} />
        <Stat dark label="You owe suppliers" value="₹38,200" note="Next due on 26 Dec" href="/purchases/suppliers" />
      </div>
      <Split>
        <Card className="lg:min-h-0">
          <CardHead title="Purchase orders" right={<Tabs label="Orders" items={TABS} value={tab} onChange={(t) => { setTab(t); list.reset(); }} />} />
          <Table
            cols="minmax(0,1fr) 84px 76px 84px 110px"
            head={["Item", "Order", "Expected", "Amount", "Status"]}
            empty="No orders match."
            rows={list.rows.map((o) => ({
              key: o.no,
              href: `/purchases/${slug(o.no)}`,
              cells: [<Who key="i" pic={<Thumb id={findItem(o.item).id} size={40} />} title={o.title} sub={o.supplier} />, o.no, o.when, <b key="a">{rs(o.amount)}</b>, <Status key="s" tone={orderTone(o.status)}>{o.status}</Status>],
            }))}
          />
          {list.foot}
        </Card>
        <div className="flex min-w-0 flex-col gap-4 lg:min-h-0">
          <Card tone="yellow" className="shrink-0 lg:h-[292px]">
            <CardHead title={!card.length ? "Nothing to approve" : ok ? "All approved" : "Ready to approve"} />
            <div className="my-3 flex gap-2.5">{card.map((o) => <Thumb key={o.no} id={findItem(o.item).id} name={o.item} size={86} className="rounded-[16px]! ring-2 ring-white" />)}</div>
            <p className="text-[27px] leading-9 font-bold">{rs(total(card))}</p>
            <p className={`text-[15px] ${muted}`}>{!card.length ? "New orders will show here" : ok ? "The suppliers have your orders" : `${count(waiting.length)} in total`}</p>
            <Foot>{!card.length ? <Btn href="/purchases/new">New order</Btn> : ok ? <Btn onClick={() => setSeeing(true)}>See them</Btn> : <Btn onClick={() => { setOrders(waiting.map((o) => o.no), "On the way"); say(`${count(waiting.length)} sent to the suppliers`); }}>Approve all</Btn>}</Foot>
          </Card>
          <Card tone="dark" className="ui-scroll flex-1">
            <CardHead title="Pay suppliers" sub="₹38,200 to 4 suppliers" right={<More href="/purchases/suppliers" />} />
            <ul className="mt-2 flex flex-1 flex-col divide-y divide-[#33363b]">
              {SUPPLIERS.filter((s) => s.owed).map((s) => (
                <li key={s.name} className="flex min-h-[64px] flex-1 items-center gap-4">
                  <Who className="flex-1" title={s.name} sub={`Due ${s.by}`} right={<b className="text-[16px]">{rs(s.owed)}</b>} />
                  <TextLink tone="yellow" href={`/purchases/pay?supplier=${encodeURIComponent(s.name)}`} aria-label={`Pay ${s.name}`}>Pay</TextLink>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </Split>
      <Dialog open={seeing} onClose={() => setSeeing(false)} label="Orders you approved">
        <h2 className="text-[25px] leading-8 font-bold tracking-[-0.01em]">Orders you approved</h2>
        <p className="mt-1 text-[16px] text-[#62656b]">Click an order to see where it is now</p>
        <ul className="my-5 flex flex-col gap-2.5">
          {approved.map((o) => (
            <li key={o.no}>
              <Link href={`/purchases/${slug(o.no)}`} className="ui-tile block p-[12px_16px]">
                <Who pic={<Thumb id={findItem(o.item).id} size={48} />} title={o.title} sub={`${o.supplier}, ${o.status === "Received" ? "came in" : `arrives ${o.when}`}`} right={<b className="text-[16px]">{rs(o.amount)}</b>} />
              </Link>
            </li>
          ))}
        </ul>
        <Btn onClick={() => setSeeing(false)} className="h-11 px-7">Close</Btn>
      </Dialog>
    </Screen>
  );
}
