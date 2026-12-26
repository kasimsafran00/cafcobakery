"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { useDone } from "@/components/app/dialogs";
import { Bar, Bars, Btn, Card, CardHead, Fact, Foot, Lines, Screen, Split, Stepper, Table, Tabs, Thumb, muted, usePager } from "@/components/app/kit";
import { cn } from "@/components/ui/cn";
import { useInventory } from "@/lib/demo/inventoryStore";
import { isLow, itemMoves, num, rs, slug, soldWeek, units, type Item } from "@/lib/demo/app";
import { ItemForm } from "../ItemForm";

/** Item details (Figma 1564:8424). */
export default function ItemPage() {
  const { id } = useParams<{ id: string }>();
  const { items, ready } = useInventory();
  const item = items.find((i) => i.id === id);
  if (item) return <Details key={item.id} item={item} />;
  if (!ready) return null;
  return (
    <Screen title="Item not found" sub="It may have been removed" back="/inventory">
      <Card className="items-start gap-4"><p>We couldn&apos;t find this item in your stock.</p><Btn href="/inventory">Back to Inventory</Btn></Card>
    </Screen>
  );
}

function Details({ item: i }: { item: Item }) {
  const low = isLow(i);
  const [edit, setEdit] = useState(false);
  const [tab, setTab] = useState<"All" | "Came in" | "Went out">("All");
  const [more, setMore] = useState(i.id === "milk-bread" ? 400 : Math.max(i.warn, 50));
  const { finish, dialog } = useDone("/purchases", "See your orders");
  const moves = itemMoves(i);
  const list = usePager(moves.filter((m) => tab === "All" || (tab === "Came in" ? m.change > 0 : m.change < 0)), 6, "changes");
  const week = soldWeek(i);
  if (edit) return <ItemForm edit={i} />;

  return (
    <Screen title={i.name} sub={low ? `Running low, only ${i.qty} ${units(i, i.qty)} left` : `${num(i.qty)} ${units(i, i.qty)} in stock`} back="/inventory" action={<Btn onClick={() => setEdit(true)}>Edit item</Btn>}>
      <Split className="lg:h-[276px] lg:flex-none">
        <Card className="flex-row! flex-wrap gap-6 p-3! sm:flex-nowrap">
          <Thumb id={i.photo} name={i.name} size={252} className="rounded-[16px]! max-sm:h-[200px]! max-sm:w-full!" />
          <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 py-2 pr-3">
            <div>
              <h2 className="text-[17px] font-bold">In stock now</h2>
              <p><b className="text-[50px] leading-[58px] font-black tracking-[-0.02em]">{num(i.qty)}</b> <span className={`text-[16px] ${muted}`}>{units(i, i.qty)} left</span></p>
            </div>
            <div>
              <Bar value={i.level} color={low ? "#d23b25" : "#26282c"} />
              <p className={`mt-2 text-[15px] ${muted}`}>Order when only {i.warn} are left</p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Fact value={rs(i.buy)} label="you buy" /><Fact value={rs(i.sell)} label="you sell" /><Fact value={rs(i.sell - i.buy)} label="you earn" /><Fact value={i.type} label="type" />
            </div>
          </div>
        </Card>
        <Card tone="dark">
          <CardHead title="Order more" sub={`From ${i.supplier}`} />
          <div className="mt-4 mb-4 flex items-center justify-between"><span className="text-[16px] font-bold">How many {i.unit[1]}</span><Stepper label={i.unit[1]} value={more} step={10} onChange={setMore} /></div>
          <Lines rows={[["Arrives", "Sat 26 Dec"], ["Total", rs(more * i.buy)]]} />
          <Foot><Btn tone="yellow" disabled={!more} onClick={() => finish("Order sent", `${num(more)} ${units(i, more)} of ${i.name.toLowerCase()} from ${i.supplier}, ${rs(more * i.buy)}.`)}>Order now</Btn></Foot>
        </Card>
      </Split>
      <Split>
        <Card className="lg:min-h-0">
          <CardHead title="Stock in and out" right={<Tabs label="Changes" items={["All", "Came in", "Went out"] as const} value={tab} onChange={(t) => { setTab(t); list.reset(); }} />} />
          <Table
            cols="minmax(0,1fr) 110px 150px 70px"
            head={["What happened", "Bill or order", "When", "r:Change"]}
            rows={list.rows.map((m, n) => ({
              key: m.ref + n + m.when,
              href: m.ref.startsWith("BIL") ? `/sales/${slug(m.ref)}` : undefined,
              cells: [<span key="w"><b className="block truncate">{m.what}</b><span className={`text-[14px] ${muted}`}>{m.who}</span></span>, m.ref, m.when, <b key="c" className={cn(m.change > 0 && "text-[#17703f]")}>{m.change > 0 ? "+" : "-"}{Math.abs(m.change)}</b>],
            }))}
          />
          {list.foot}
        </Card>
        <Card className="gap-4 max-lg:min-h-[320px]">
          <CardHead title="Sold each day" sub={i.perDay ? `${num(week.reduce((s, d) => s + d.value, 0))} in the last 7 days` : "Nothing sold yet"} />
          {i.perDay > 0 && <Bars data={week.map((d) => ({ ...d, text: String(d.value) }))} best={6} />}
        </Card>
      </Split>
      {dialog}
    </Screen>
  );
}
