"use client";

import { useState } from "react";
import { DownloadDialog } from "@/components/app/dialogs";
import { Bar, Bars, Btn, Card, CardHead, Person, Screen, Split, Table, Tabs, Who, muted, usePager } from "@/components/app/kit";
import { BILLS, PAYMENTS, WEEK_DAYS, findShop, rs, slug } from "@/lib/demo/app";

const HOW = [{ name: "UPI", value: 72100 }, { name: "Cash", value: 33600 }, { name: "Cheque or bank", value: 18600 }];

/** Payment history (Figma 1567:7863). */
export default function History() {
  const [tab, setTab] = useState<"All" | "UPI" | "Cash" | "Cheque">("All");
  const [q, setQ] = useState("");
  const [down, setDown] = useState(false);
  const all = PAYMENTS.filter((p) => (tab === "All" || p.how === tab) && `${p.shop} ${p.bill}`.toLowerCase().includes(q.trim().toLowerCase()));
  const list = usePager(all, 7, "payments");

  return (
    <Screen title="Payment history" sub="14 payments in the last 7 days" back="/collections" search="Search shops or bills" onSearch={(v) => { setQ(v); list.reset(); }} action={<Btn icon="download" onClick={() => setDown(true)}>Download</Btn>}>
      <Split className="lg:h-[246px] lg:flex-none">
        <Card className="flex-row! flex-wrap gap-6 sm:flex-nowrap">
          <div className="flex w-full flex-col justify-between gap-3 sm:w-[220px] sm:shrink-0">
            <h2 className="text-[17px] font-bold">Collected in the last 7 days</h2>
            <div><p className="text-[44px] leading-[52px] font-black tracking-[-0.03em]">₹1,24,300</p><p className="text-[15px] font-semibold text-[#17703f]">9.4% more than last week</p></div>
            <p className={`text-[15px] ${muted}`}>14 payments from 8 shops</p>
          </div>
          <div className="flex min-w-0 flex-1"><Bars best={6} data={[14.2, 19.8, 12.5, 16.4, 18.1, 21.9, 21.4].map((v, i) => ({ label: WEEK_DAYS[i], value: v, text: `₹${v}K` }))} /></div>
        </Card>
        <Card tone="dark" className="justify-between gap-3">
          <CardHead title="How shops pay" />
          {HOW.map((h, i) => <div key={h.name}><div className="mb-2 flex justify-between text-[16px]"><span>{h.name}</span><b>{rs(h.value)}</b></div><Bar value={(h.value / 72100) * 100} color={["#fac02e", "#fff", "#c98a12"][i]} track="#34363b" /></div>)}
        </Card>
      </Split>
      <Card className="flex-1 lg:min-h-0">
        <CardHead title="Payments" right={<Tabs label="Payments" items={["All", "UPI", "Cash", "Cheque"] as const} value={tab} onChange={(t) => { setTab(t); list.reset(); }} />} />
        <Table
          cols="minmax(0,1fr) 110px 90px 110px 170px 90px"
          min={800}
          head={["Shop", "Bill", "How", "Taken by", "When", "r:Amount"]}
          empty="No payments match."
          rows={list.rows.map((p) => ({ key: p.bill, href: BILLS.some((b) => b.no === p.bill) ? `/sales/${slug(p.bill)}` : undefined, cells: [<Who key="s" pic={<Person id={findShop(p.shop)?.photo} name={p.shop} size={40} />} title={p.shop} sub={findShop(p.shop)?.owner} />, p.bill, p.how, p.by, p.when, <b key="a">{rs(p.amount)}</b>] }))}
        />
        {list.foot}
      </Card>
      <DownloadDialog open={down} onClose={() => setDown(false)} what="payments" rows={[["Shop", "Bill", "How", "Taken by", "When", "Amount"], ...all.map((p) => [p.shop, p.bill, p.how, p.by, p.when, p.amount])]} />
    </Screen>
  );
}
