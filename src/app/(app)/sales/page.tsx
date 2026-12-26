"use client";

import { useState } from "react";
import { Bars, Bar, Btn, Card, CardHead, More, Person, Screen, Split, Stat, Status, Table, Tabs, Trend, Who, usePager } from "@/components/app/kit";
import { CountUp } from "@/components/ui/CountUp";
import { BILLS, SALES_WEEK, TOP_SHOPS, billTone, findShop, rs, slug } from "@/lib/demo/app";

const TABS = ["All", "Paid", "Part paid", "Unpaid"] as const;

/** Sales & bills (Figma 1545:7457). */
export default function Sales() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  const [q, setQ] = useState("");
  const n = q.trim().toLowerCase();
  const list = usePager(BILLS.filter((b) => (tab === "All" || b.status === tab) && `${b.no} ${b.shop}`.toLowerCase().includes(n)), 8, "bills");

  return (
    <Screen title="Sales & bills" sub="214 bills in the last 7 days" search="Search bills or shops" onSearch={(v) => { setQ(v); list.reset(); }} action={<Btn icon="plus" href="/sales/new">New bill</Btn>}>
      <div className="grid gap-4 lg:h-[276px] lg:shrink-0 lg:grid-cols-[minmax(0,614fr)_minmax(0,520fr)]">
        <Card className="max-lg:min-h-[290px]">
          <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-[17px] font-bold">Sales in the last 7 days</h2>
              <CountUp text="₹16,84,300" className="text-[38px] leading-11 font-black tracking-[-0.02em]" />
              <p className="text-[15px] font-semibold text-[#17703f]">11.2% more than last week</p>
            </div>
            <More href="/reports" />
          </div>
          <Bars data={SALES_WEEK} best={6} />
        </Card>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Stat label="Bills made" value="214" note="46 today" visual={<Trend />} />
          <Stat label="Average bill" value="₹7,870" note="+4.8% vs last week" visual={<Trend shape="wave" color="#26282c" />} />
          <Stat label="Fully paid" value="176" note="of 214 bills" visual={<Ring value={176 / 214} />} />
          <Stat dark label="Still to collect" value="₹86,420" note="From 18 shops" href="/collections" />
        </div>
      </div>
      <Split>
        <Card className="lg:min-h-0">
          <CardHead title="Bills" right={<Tabs label="Bills" items={TABS} value={tab} onChange={(t) => { setTab(t); list.reset(); }} />} />
          <Table
            cols="minmax(0,1fr) 90px 60px 90px 100px"
            head={["Shop", "Bill", "Items", "Amount", "Status"]}
            empty="No bills match."
            rows={list.rows.map((b) => ({
              key: b.no,
              href: `/sales/${slug(b.no)}`,
              cells: [<Who key="s" pic={<Person id={findShop(b.shop)?.photo} name={b.shop} size={36} />} title={b.shop} sub={b.time} />, b.no, b.items, <b key="a">{rs(b.amount)}</b>, <Status key="t" tone={billTone(b.status)}>{b.status}</Status>],
            }))}
          />
          {list.foot}
        </Card>
        <Card tone="dark" className="ui-scroll">
          <CardHead title="Top shops" sub="Biggest buyers this week" right={<More href="/customers" />} />
          <ul className="mt-3 flex flex-1 flex-col justify-between gap-3">
            {TOP_SHOPS.map((s) => (
              <li key={s.name}>
                <Who className="mb-2" pic={<Person id={findShop(s.name)?.photo} name={s.name} size={36} />} title={s.name} sub={`${s.bills} bills`} right={<b className="text-[16px]">{rs(s.amount)}</b>} />
                <Bar value={(s.amount / 64200) * 100} color="#fac02e" track="#34363b" />
              </li>
            ))}
          </ul>
        </Card>
      </Split>
    </Screen>
  );
}

function Ring({ value }: { value: number }) {
  return (
    <svg width="54" height="54" viewBox="0 0 54 54" aria-hidden>
      <circle cx="27" cy="27" r="21" fill="none" stroke="#ecece8" strokeWidth="9" />
      <circle className="fx-fade" cx="27" cy="27" r="21" fill="none" stroke="#fac02e" strokeWidth="9" strokeLinecap="round" pathLength={1} strokeDasharray={`${value} 1`} transform="rotate(-90 27 27)" />
    </svg>
  );
}
