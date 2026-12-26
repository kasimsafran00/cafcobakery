"use client";

import { useState } from "react";
import { ReminderDialog } from "@/components/app/dialogs";
import { Icon } from "@/components/app/icons";
import { Btn, Card, CardHead, More, Person, Screen, Share, Split, Stat, Status, Table, Tabs, TextLink, Who, muted, usePager } from "@/components/app/kit";
import { CountUp } from "@/components/ui/CountUp";
import { DUES, PAYMENTS, PROMISED, TO_COLLECT, findShop, rs, slug } from "@/lib/demo/app";

const TABS = ["All", "Late", "Due today", "Due soon"] as const;
const PARTS = [
  { name: "Due today", value: 9250, color: "#ffffff" },
  { name: "Due in 7 days", value: 44570, color: "#fac02e" },
  { name: "Late", value: 32600, color: "#e5533d" },
];

/** Collections (Figma 1546:7460). */
export default function Collections() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  const [q, setQ] = useState("");
  const [remind, setRemind] = useState<string | null>(null);
  const [sent, setSent] = useState<string[]>([]);
  const list = usePager(DUES.filter((d) => (tab === "All" || d.group === tab) && d.shop.toLowerCase().includes(q.trim().toLowerCase())), 8, "shops");

  return (
    <Screen title="Collections" sub={`${DUES.length} shops need to pay you`} search="Search shops" onSearch={(v) => { setQ(v); list.reset(); }} action={<Btn icon="plus" href="/collections/record">Add payment</Btn>}>
      <div className="grid gap-4 lg:h-[252px] lg:shrink-0 lg:grid-cols-[minmax(0,614fr)_minmax(0,252fr)_minmax(0,252fr)]">
        <Card tone="dark" className="justify-between gap-3">
          <div><h2 className="text-[17px] font-bold">Money to collect</h2><CountUp text={rs(TO_COLLECT)} className="text-[50px] leading-[58px] font-black tracking-[-0.03em]" /></div>
          <Share parts={PARTS} />
          <div className="grid grid-cols-3 gap-3">{PARTS.map((p) => <div key={p.name} className="text-[15px]"><span className={`flex items-center gap-2 ${muted}`}><i className="size-2 shrink-0 rounded-full" style={{ background: p.color }} />{p.name}</span><b className="pl-4 text-[17px]">{rs(p.value)}</b></div>)}</div>
        </Card>
        <div className="grid gap-4 lg:min-h-0 lg:grid-rows-2">
          <Stat className="py-3! lg:min-h-0" label="Collected this week" value="₹1,24,300" note="14 payments" href="/collections/history" />
          <Stat className="py-3! lg:min-h-0" label="Late payments" value="2" note="₹32,600 in total" />
        </div>
        <Card tone="yellow" className="justify-between gap-3">
          <h2 className="text-[17px] font-bold">Best payer</h2>
          <div className="flex flex-col items-center text-center"><Person id="ameen" name="Crown Foods" size={76} ring="white" /><p className="mt-3 text-[19px] leading-7 font-bold">Crown Foods</p><p className={`text-[15px] ${muted}`}>Anwar P. Pays in 1 day</p></div>
          <More href="/customers/crown-foods" className="self-end" />
        </Card>
      </div>
      <Split>
        <Card className="lg:min-h-0">
          <CardHead title="Who needs to pay" right={<Tabs label="Payments due" items={TABS} value={tab} onChange={(t) => { setTab(t); list.reset(); }} />} />
          <Table
            cols="minmax(0,1fr) 44px 130px 84px 150px"
            min={680}
            head={["Shop", "Bills", "When", "Amount", ""]}
            empty="Nobody here needs to pay."
            rows={list.rows.map((d) => ({
              key: d.shop,
              href: `/customers/${slug(d.shop)}`,
              cells: [
                <Who key="s" pic={<Person id={findShop(d.shop)?.photo} name={d.shop} size={40} />} title={d.shop} sub={findShop(d.shop)?.owner} />,
                d.bills, <Status key="w" tone={d.group === "Late" ? "red" : d.group === "Due today" ? "yellow" : "grey"}>{d.when}</Status>, <b key="a">{rs(d.amount)}</b>,
                <span key="x" className="flex justify-end gap-5"><TextLink onClick={() => setRemind(d.shop)} aria-label={`Remind ${d.shop}`}>{sent.includes(d.shop) ? "Sent" : "Remind"}</TextLink><TextLink href={`/collections/record?customer=${encodeURIComponent(d.shop)}`} aria-label={`Mark ${d.shop} as paid`}>Mark paid</TextLink></span>,
              ],
            }))}
          />
          {list.foot}
        </Card>
        <div className="flex min-w-0 flex-col gap-4 lg:min-h-0">
          <Card className="ui-scroll flex-1">
            <CardHead title="Promised today" sub="₹23,850 from 3 shops" />
            <ul className="mt-2 flex flex-1 flex-col divide-y divide-[#ece9e2]">{PROMISED.map((p) => <li key={p.shop} className="flex min-h-[60px] flex-1 items-center"><Who className="w-full" pic={<Person id={findShop(p.shop)?.photo} name={p.shop} size={40} />} title={p.shop} sub={p.note} right={<b className="text-[16px]">{rs(p.amount)}</b>} /></li>)}</ul>
          </Card>
          <Card className="ui-scroll flex-1">
            <CardHead title="Latest payments" right={<More href="/collections/history" />} />
            <ul className="mt-2 flex flex-1 flex-col divide-y divide-[#ece9e2]">{[PAYMENTS[2], PAYMENTS[1], PAYMENTS[0]].map((p) => <li key={p.bill} className="flex min-h-[60px] flex-1 items-center"><Who className="w-full" pic={<span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#ffefc0]"><Icon name="check" className="size-4" /></span>} title={p.shop} sub={p.how} right={<b className="text-[16px] text-[#17703f]">+{rs(p.amount)}</b>} /></li>)}</ul>
          </Card>
        </div>
      </Split>
      <ReminderDialog shop={remind} onClose={() => setRemind(null)} onSent={(s) => setSent([...sent, s])} />
    </Screen>
  );
}
