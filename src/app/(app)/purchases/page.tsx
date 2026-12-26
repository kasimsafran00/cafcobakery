"use client";

import { useState } from "react";
import { Btn, Card, CardHead, Foot, More, Screen, Split, Stat, Status, Table, Tabs, TextLink, Thumb, Trend, Who, muted, usePager, useToast } from "@/components/app/kit";
import { ORDERS, SUPPLIERS, findItem, orderTone, rs, slug } from "@/lib/demo/app";

const TABS = ["All", "To approve", "On the way", "Received"] as const;

/** Purchases (Figma 1544:8148). */
export default function Purchases() {
  const say = useToast();
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  const [q, setQ] = useState("");
  const [ok, setOk] = useState(false);
  const orders = ORDERS.map((o) => (ok && o.status === "To approve" ? { ...o, status: "On the way" as const } : o));
  const list = usePager(orders.filter((o) => (tab === "All" || o.status === tab) && `${o.no} ${o.title} ${o.supplier}`.toLowerCase().includes(q.trim().toLowerCase())), 9, "orders");

  return (
    <Screen title="Purchases" sub={ok ? "7 orders are on the way" : "3 orders need your OK, 4 are on the way"} search="Search orders or suppliers" onSearch={(v) => { setQ(v); list.reset(); }} action={<Btn icon="plus" href="/purchases/new">New order</Btn>}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:h-[130px] lg:shrink-0 lg:grid-cols-4">
        <Stat label="Purchase spend" value="₹2.04L" note="+6.2% vs last month" visual={<Trend shape="wave" color="#26282c" />} />
        <Stat label="Open orders" value="7" note={ok ? "All on the way" : "3 to approve, 4 coming"} />
        <Stat label="On the way" value={ok ? "₹1,28,850" : "₹86,400"} note={ok ? "7 orders" : "4 orders"} visual={<div className="flex -space-x-2">{["butter-cookies", "rusk", "croissants"].map((i) => <Thumb key={i} id={i} size={30} className="rounded-full! ring-3 ring-white" />)}</div>} />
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
          <Card tone="yellow" className="shrink-0 lg:h-[276px]">
            <CardHead title={ok ? "All approved" : "Ready to approve"} />
            <div className="my-3 flex gap-2.5">{["milk-bread", "soft-buns", "cream-cake"].map((i) => <Thumb key={i} id={i} size={86} className="rounded-[16px]! ring-2 ring-white" />)}</div>
            <p className="text-[24px] leading-8 font-bold">₹42,450</p>
            <p className={`text-[13px] ${muted}`}>{ok ? "The suppliers have your orders" : "3 orders in total"}</p>
            <Foot>{ok ? <Btn onClick={() => setTab("On the way")}>See them</Btn> : <Btn onClick={() => { setOk(true); say("3 orders sent to the suppliers"); }}>Approve all</Btn>}</Foot>
          </Card>
          <Card tone="dark" className="ui-scroll flex-1">
            <CardHead title="Pay suppliers" sub="₹38,200 to 4 suppliers" right={<More href="/purchases/suppliers" />} />
            <ul className="mt-2 flex flex-1 flex-col divide-y divide-[#33363b]">
              {SUPPLIERS.filter((s) => s.owed).map((s) => (
                <li key={s.name} className="flex min-h-[64px] flex-1 items-center gap-4">
                  <Who className="flex-1" title={s.name} sub={`Due ${s.by}`} right={<b className="text-[14px]">{rs(s.owed)}</b>} />
                  <TextLink tone="yellow" href={`/purchases/pay?supplier=${encodeURIComponent(s.name)}`} aria-label={`Pay ${s.name}`}>Pay</TextLink>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </Split>
    </Screen>
  );
}
