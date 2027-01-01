"use client";

import Link from "next/link";
import { useState } from "react";
import { useDone } from "@/components/app/dialogs";
import { Bar, Btn, Card, CardHead, Foot, More, Screen, Share, Split, Status, Tabs, Thumb, Who, muted } from "@/components/app/kit";
import { CountUp } from "@/components/ui/CountUp";
import { useInventory } from "@/lib/demo/inventoryStore";
import { REORDER, findItem, isLow, num, rs, units } from "@/lib/demo/app";

const TABS = ["All", "Running low", "Bread", "Cakes", "Snacks", "Biscuits"] as const;
const VALUE = [
  { name: "Bread and buns", value: 210400, color: "#fac02e" },
  { name: "Cakes", value: 186300, color: "#26282c" },
  { name: "Snacks", value: 142500, color: "#c98a12" },
  { name: "Biscuits and rusk", value: 109000, color: "#ddd5c4" },
];

/** Inventory (Figma 1544:7465). */
export default function Inventory() {
  const { items } = useInventory();
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  const [q, setQ] = useState("");
  const { finish, dialog } = useDone("/purchases", "See your orders");
  const shown = items.filter((i) => (tab === "All" || (tab === "Running low" ? isLow(i) : i.type === tab)) && `${i.name} ${i.supplier}`.toLowerCase().includes(q.trim().toLowerCase()));
  const again = REORDER.map((r) => ({ ...findItem(r.name), order: r.qty }));

  return (
    <Screen title="Inventory" sub={`142 items in stock, ${items.filter(isLow).length} are running low`} search="Search items" onSearch={setQ} action={<Btn icon="plus" href="/inventory/new">Add item</Btn>}>
      <Split className="lg:h-[196px] lg:flex-none">
        <Card className="justify-between gap-3">
          <div>
            <h2 className="text-[17px] font-bold">Stock value</h2>
            <CountUp text="₹6,48,200" className="text-[38px] leading-11 font-black tracking-[-0.02em]" />
          </div>
          <Share parts={VALUE} />
          <div className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-4">
            {VALUE.map((v) => (
              <div key={v.name} className="text-[15px]">
                <span className={`flex items-center gap-2 ${muted}`}><i className="size-2 rounded-full" style={{ background: v.color }} />{v.name}</span>
                <b className="pl-4">{rs(v.value)}</b>
              </div>
            ))}
          </div>
        </Card>
        <Card tone="yellow" className="justify-between gap-3">
          <h2 className="text-[17px] font-bold">Arriving tomorrow</h2>
          <Who pic={<Thumb id="butter-cookies" size={56} className="ring-2 ring-white" />} title="Butter cookies" sub="400 boxes from Crispy Snacks" />
          <div className="flex items-center justify-between text-[15px]"><b>Fri, 9 AM</b><More href="/purchases/po-0219" /></div>
        </Card>
      </Split>

      <Split>
        <Card className="lg:min-h-0">
          <CardHead title="All items" right={<Tabs label="Items" items={TABS} value={tab} onChange={setTab} />} />
          <div className="ui-scroll -mr-3 mt-3 grid flex-1 auto-rows-[minmax(178px,1fr)] grid-cols-1 content-start gap-3 pr-3 sm:grid-cols-2 xl:grid-cols-3">
            {shown.map((i) => (
              <Link key={i.id} href={`/inventory/${i.id}`} className="ui-tile group flex max-h-[230px] flex-col justify-between gap-1.5 p-3.5">
                <Who pic={<Thumb id={i.photo} name={i.name} size={72} className="rounded-[14px]! transition-transform group-hover:scale-105" />} title={<span className="text-[17px] whitespace-normal">{i.name}</span>} sub={`${rs(i.buy)} a ${i.unit[0]}`} />
                <div className="flex items-baseline justify-between">
                  <span><b className="text-[27px] leading-8">{num(i.qty)}</b> <span className="text-[15px] text-[#62656b]">{units(i, i.qty)}</span></span>
                  <Status tone={isLow(i) ? "red" : "green"}>{isLow(i) ? "Low" : "Good"}</Status>
                </div>
                <Bar value={i.level} color={isLow(i) ? "#d23b25" : "#26282c"} track="#e8e4da" />
              </Link>
            ))}
            {!shown.length && <p className="col-span-full py-10 text-center text-[16px] text-[#62656b]">No items match.</p>}
          </div>
        </Card>
        <Card tone="dark" className="ui-scroll">
          <CardHead title="Order again" sub="3 items are running low" />
          <ul className="mt-2 flex flex-col divide-y divide-[#33363b]">
            {again.map((i) => (
              <li key={i.id} className="py-4">
                <Who pic={<Thumb id={i.id} size={64} />} title={i.name} sub={<>{i.supplier}<br />{i.order} {units(i, i.order)}</>} right={<b className="text-[16px]">{rs(i.order * i.buy)}</b>} />
              </li>
            ))}
          </ul>
          <div className="mt-auto flex items-baseline justify-between pt-4"><span className={`text-[15px] ${muted}`}>Total</span><b className="text-[27px]">₹42,450</b></div>
          <div className="[&>div]:mt-0"><Foot><Btn tone="yellow" onClick={() => finish("3 orders created", "They are waiting for your OK in Purchases, ₹42,450 in total.")}>Create 3 orders</Btn></Foot></div>
        </Card>
      </Split>
      {dialog}
    </Screen>
  );
}
