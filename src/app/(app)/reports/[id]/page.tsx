"use client";

import { notFound, useParams } from "next/navigation";
import { useState } from "react";
import { DownloadDialog } from "@/components/app/dialogs";
import { Bar, Bars, Btn, Card, CardHead, Person, Screen, Split, Stat, Table, Tabs, Thumb, Trend, Who, muted } from "@/components/app/kit";
import { DUES, ITEMS, SAVED_REPORTS, SUPPLIERS, TO_COLLECT, findShop, isLow, num, rs, units } from "@/lib/demo/app";

/** One of the saved reports from the Reports page. */
export default function ReportPage() {
  const { id } = useParams<{ id: string }>();
  const r = SAVED_REPORTS.find((x) => x.id === id);
  if (!r) notFound();
  if (id === "november-sales") return <NovemberSales />;
  return <ListReport id={id} />;
}

const BY = {
  "By item": [["Milk bread", "47,500 loaves", 19, 18, "milk-bread"], ["Soft buns", "33,300 packs", 16, 16, "soft-buns"], ["Cream cake", "3,570 cakes", 15, 15, "cream-cake"], ["Egg puffs", "45,800 pieces", 11, 11, "egg-puffs"], ["Rusk", "15,000 packs", 9, 9, "rusk"]],
  "By shop": [["Hill Palace", "46 bills", 2.6, 2.5], ["Crown Foods", "38 bills", 1.8, 1.7], ["Green Mart", "41 bills", 1.6, 1.6], ["Beach Cafe", "33 bills", 1.3, 1.3], ["Malabar Stores", "29 bills", 1.1, 1.1]],
  "By area": [["Mavoor Road", "210 bills", 22, 21], ["Beach Road", "264 bills", 20, 19], ["Palayam", "188 bills", 15, 15], ["Kallai", "171 bills", 13, 13], ["Feroke", "139 bills", 10, 10]],
} as Record<string, [string, string, number, number, string?][]>;

/** Report details (Figma 1568:9153). */
function NovemberSales() {
  const [tab, setTab] = useState("By item");
  const [down, setDown] = useState(false);
  const rows = BY[tab];
  return (
    <Screen title="November sales" sub="1 to 30 November 2026" back="/reports" action={<Btn icon="download" onClick={() => setDown(true)}>Download</Btn>}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:h-[120px] lg:shrink-0 lg:grid-cols-4">
        <Stat label="Sales" value="₹1.03Cr" note="+19.8% vs October" visual={<Trend />} />
        <Stat label="Costs" value="₹77L" note="+19.4% vs October" visual={<Trend shape="wave" color="#26282c" />} />
        <Stat dark label="Profit" value="₹26L" note="Your best month" visual={<Trend shape="climb" dark />} />
        <Stat label="Bills made" value="1,310" note="44 each day" />
      </div>
      <Split>
        <div className="flex min-w-0 flex-col gap-4 lg:min-h-0">
          <Card className="shrink-0 lg:h-[270px]">
            <CardHead title="Sales each week" sub="22 to 28 November was the best week" />
            <div className="mt-2 flex min-h-[150px] flex-1"><Bars best={3} data={[["1 to 7", 22.1], ["8 to 14", 23.4], ["15 to 21", 25.2], ["22 to 28", 25.6], ["29 and 30", 6.7]].map(([l, v]) => ({ label: String(l), value: Number(v), text: `₹${v}L` }))} /></div>
          </Card>
          <Card className="flex-1 lg:min-h-0">
            <CardHead title="Where sales came from" right={<Tabs label="Sales" items={Object.keys(BY)} value={tab} onChange={setTab} />} />
            <Table cols="minmax(0,1fr) 120px 80px 190px" rowMax={84} head={[tab.replace("By ", "").replace(/^./, (c) => c.toUpperCase()), tab === "By item" ? "Sold" : "Bills", "Money", "Share"]} rows={rows.map(([name, sold, money, share, img]) => ({ key: name, cells: [<Who key="n" pic={img ? <Thumb id={img} size={42} /> : <Person id={findShop(name)?.photo} name={name} size={40} />} title={name} />, sold, <b key="m">₹{money}L</b>, <span key="s" className="flex items-center gap-3"><Bar value={share * (tab === "By shop" ? 35 : 4.7)} /><span className="w-9 shrink-0 text-[15px]">{share}%</span></span>] }))} />
          </Card>
        </div>
        <div className="flex min-w-0 flex-col gap-4 lg:min-h-0">
          <Card tone="yellow" className="ui-scroll shrink-0">
            <CardHead title="In short" />
            <ul className="flex flex-col divide-y divide-[#f8db8c]">{[["You sold more than ever", "₹17L more than October"], ["Cakes grew the most", "Up 31%, thanks to weddings"], ["Two shops pay late", "Sunrise and Green Mart"]].map(([t, s]) => <li key={t} className="py-4 last:pb-1"><Who title={t} sub={s} /></li>)}</ul>
          </Card>
          <Card className="ui-scroll flex-1">
            <CardHead title="Best shops" />
            <ul className="mt-3 flex flex-1 flex-col justify-between gap-3">{BY["By shop"].map(([n, , v]) => <li key={n}><Who className="mb-2" pic={<Person id={findShop(n)?.photo} name={n} size={36} />} title={n} right={<b className="text-[16px]">₹{v}L</b>} /><Bar value={(v / 2.6) * 100} /></li>)}</ul>
          </Card>
        </div>
      </Split>
      <DownloadDialog open={down} onClose={() => setDown(false)} what="November sales" rows={[["Name", "Sold", "Money (lakh)", "Share %"], ...rows.map((r) => r.slice(0, 4) as (string | number)[])]} />
    </Screen>
  );
}

type Rep = { title: string; sub: string; stats: [string, string, string][]; head: string[]; rows: (string | number)[][]; pic?: (name: string) => React.ReactNode; short: [string, string][] };
const REPORTS: Record<string, Rep> = {
  "gst-november": {
    title: "GST for November",
    sub: "1 to 30 November 2026",
    stats: [["Tax on sales", "₹5.15L", "5% of what you sold"], ["Tax you already paid", "₹3.85L", "On what you bought"], ["Left to pay", "₹1.30L", "File by 20 Jan"], ["Bills with GST", "1,310", "None are missing"]],
    head: ["Week", "Sales", "Tax on sales", "r:Tax you paid"],
    rows: [["1 to 7 November", "₹22.1L", "₹1.11L", "₹0.83L"], ["8 to 14 November", "₹23.4L", "₹1.17L", "₹0.87L"], ["15 to 21 November", "₹25.2L", "₹1.26L", "₹0.94L"], ["22 to 28 November", "₹25.6L", "₹1.28L", "₹0.96L"], ["29 and 30 November", "₹6.7L", "₹0.33L", "₹0.25L"]],
    short: [["₹1.30L is left to pay", "File it by 20 January"], ["All bills have a GST number", "Nothing to fix"]],
  },
  "stock-count": {
    title: "Stock count",
    sub: "Counted on 30 November 2026",
    stats: [["Stock value", "₹6,48,200", "What you paid for it"], ["Items", "142", "in stock"], ["Running low", "3", "Order these again"], ["Damaged", "18", "this month"]],
    head: ["Item", "In stock", "You paid", "r:Worth"],
    rows: ITEMS.map((i) => [i.name, `${num(i.qty)} ${units(i, i.qty)}`, rs(i.buy), rs(i.qty * i.buy)]),
    pic: (n) => <Thumb id={ITEMS.find((i) => i.name === n)?.id} size={40} />,
    short: [["Three items are low", ITEMS.filter(isLow).map((i) => i.name).join(", ")], ["Everything else is fine", "No need to order today"]],
  },
  "who-needs-to-pay": {
    title: "Who needs to pay",
    sub: `${DUES.length} shops, ${rs(TO_COLLECT)}`,
    stats: [["Money to collect", rs(TO_COLLECT), `From ${DUES.length} shops`], ["Late", "₹32,600", "2 shops"], ["Due today", "₹9,250", "1 shop"], ["Due in 7 days", "₹44,570", "15 shops"]],
    head: ["Shop", "Bills", "When", "r:Amount"],
    rows: DUES.map((d) => [d.shop, d.bills, d.when, rs(d.amount)]),
    pic: (n) => <Person id={findShop(n)?.photo} name={n} size={38} />,
    short: [["Sunrise is the most late", "₹18,600, 12 days"], ["Green Mart is on hold", "₹14,000, 8 days late"], ["Most shops pay on time", "15 of 18 are not late"]],
  },
  "supplier-payments": {
    title: "Supplier payments",
    sub: "What you bought and still owe",
    stats: [["Bought this month", "₹2.04L", "From 6 suppliers"], ["You owe", "₹38,200", "To 4 suppliers"], ["Next due", "26 Dec", "Malabar Foods"], ["On time", "9 of 10", "last deliveries"]],
    head: ["Supplier", "Bought", "Pay by", "r:You owe"],
    rows: SUPPLIERS.map((s) => [s.name, rs(s.month), s.by || "All paid", rs(s.owed)]),
    pic: (n) => <Person name={n} size={40} />,
    short: [["Pay Malabar Foods first", "₹12,400 by 26 Dec"], ["Two suppliers are fully paid", "Kerala Treats and Golden Crust"]],
  },
};

function ListReport({ id }: { id: string }) {
  const r = REPORTS[id];
  const [down, setDown] = useState(false);
  return (
    <Screen title={r.title} sub={r.sub} back="/reports" action={<Btn icon="download" onClick={() => setDown(true)}>Download</Btn>}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:h-[120px] lg:shrink-0 lg:grid-cols-4">{r.stats.map(([l, v, n], i) => <Stat key={l} label={l} value={v} note={n} dark={i === 0} />)}</div>
      <Split>
        <Card className="lg:min-h-0">
          <CardHead title="Details" />
          <Table cols="minmax(0,1fr) 130px 140px 110px" head={r.head} rows={r.rows.map((row) => ({ key: String(row[0]), cells: [<Who key="n" pic={r.pic?.(String(row[0]))} title={row[0]} />, row[1], row[2], <b key="v">{row[3]}</b>] }))} />
        </Card>
        <Card tone="yellow">
          <CardHead title="In short" />
          <ul className="mt-1 flex flex-col divide-y divide-[#f8db8c]">{r.short.map(([t, s]) => <li key={t} className="py-4"><b className="text-[16px]">{t}</b><p className={`text-[15px] ${muted}`}>{s}</p></li>)}</ul>
        </Card>
      </Split>
      <DownloadDialog open={down} onClose={() => setDown(false)} what={r.title.toLowerCase()} rows={[r.head.map((h) => h.replace("r:", "")), ...r.rows]} />
    </Screen>
  );
}
