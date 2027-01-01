"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useDone } from "@/components/app/dialogs";
import { Icon } from "@/components/app/icons";
import { Btn, Card, CardHead, Field, Foot, FormError, Input, Lines, Notes, Screen, Select, Split, Stepper, TextLink, Thumb, Who, muted, useToast } from "@/components/app/kit";
import { useInventory } from "@/lib/demo/inventoryStore";
import { SUPPLIERS, addDays, day, num, rs, units, type Item } from "@/lib/demo/app";

const PAY = ["When it comes", "In 7 days", "In 15 days", "In 30 days"];

/** New order (Figma 1565:8531). */
function NewOrder() {
  const params = useSearchParams();
  const say = useToast();
  const { items } = useInventory();
  const first = SUPPLIERS.find((s) => s.name === params.get("supplier"))?.name ?? "Malabar Foods";
  const startLines = (name: string): Record<string, number> => (name === "Malabar Foods" ? { "milk-bread": 400, rusk: 100 } : Object.fromEntries(SUPPLIERS.find((s) => s.name === name)!.items.slice(0, 2).map((n) => [items.find((i) => i.name === n)?.id ?? "", 100])));
  const [supplier, setSupplier] = useState(first);
  const [lines, setLines] = useState<Record<string, number>>(() => startLines(first));
  const [date, setDate] = useState("2026-12-26");
  const [pay, setPay] = useState("In 15 days");
  const [note, setNote] = useState("");
  const [find, setFind] = useState(false);
  const [error, setError] = useState("");
  const { finish, dialog } = useDone("/purchases", "Back to Purchases");
  const s = SUPPLIERS.find((x) => x.name === supplier)!;
  const rows = Object.entries(lines).map(([id, qty]) => ({ item: items.find((i) => i.id === id)!, qty })).filter((r) => r.item);
  const total = rows.reduce((t, r) => t + r.item.buy * r.qty, 0);
  const count = rows.reduce((t, r) => t + r.qty, 0);
  const rest = items.filter((i) => !(i.id in lines));
  const add = (i: Item) => { setLines({ ...lines, [i.id]: 100 }); setFind(false); setError(""); };
  const left = (i: Item) => `${num(i.qty)} ${i.unit[1] === "loaves" ? "" : units(i, i.qty) + " "}left`;
  const dueDays = Number(pay.replace(/\D/g, "")) || 0;

  return (
    <Screen
      title="New order"
      sub="Buy stock from a supplier"
      back="/purchases"
      onSubmit={() => {
        if (!count) return setError("Add at least one item.");
        finish("Order sent", `${num(count)} items from ${supplier}, ${rs(total)}. They should arrive on ${day(date)}.`);
      }}
    >
      <Split>
        <div className="flex min-w-0 flex-col gap-4 lg:min-h-0">
          <Card className="shrink-0 gap-3.5">
            <CardHead title="Who are you buying from" />
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Supplier"><Select value={supplier} onChange={(v) => { setSupplier(v); setLines(startLines(v)); }} options={SUPPLIERS.map((x) => x.name)} /></Field>
              <Field label="Bring it on"><Input type="date" min="2026-12-24" value={date} onChange={setDate} /></Field>
              <Field label="Pay"><Select value={pay} onChange={setPay} options={PAY} /></Field>
            </div>
          </Card>
          <Card className="ui-scroll flex-1">
            <div className="relative">
              <CardHead title="What do you need" right={<TextLink onClick={() => setFind(!find)}>{find ? "Close" : "Add item"}</TextLink>} />
              {find && (
                <div className="fx-pop absolute top-9 right-0 z-10 flex max-h-[320px] w-full flex-col overflow-y-auto rounded-[18px] bg-white p-2.5 shadow-[0_12px_32px_#3d2b0f33] sm:w-[320px]">
                  {rest.map((i) => <button key={i.id} type="button" onClick={() => add(i)} className="ui-row ui-row-go px-2 py-1.5 text-left"><Who pic={<Thumb id={i.photo} name={i.name} size={36} />} title={i.name} sub={left(i)} right={<b className="text-[15px]">{rs(i.buy)}</b>} /></button>)}
                  {!rest.length && <p className="p-3 text-[15px] text-[#62656b]">Every item is already in this order.</p>}
                </div>
              )}
            </div>
            <div className="mt-3 overflow-x-auto">
              <div className="min-w-[540px]">
                <div className="grid grid-cols-[minmax(0,1fr)_60px_120px_84px_28px] gap-3 rounded-[10px] bg-[#f4f4f2] px-3 py-1.5 text-[14px] text-[#62656b]"><span>Item</span><span>Price</span><span>How many</span><span className="text-right">Total</span><span /></div>
                {rows.map(({ item: i, qty }) => (
                  <div key={i.id} className="grid min-h-[78px] grid-cols-[minmax(0,1fr)_60px_120px_84px_28px] items-center gap-3 px-3 text-[16px]">
                    <Who pic={<Thumb id={i.photo} name={i.name} size={56} />} title={i.name} sub={i.perDay ? `${num(i.qty)} left, sells ${i.perDay} a day` : left(i)} />
                    <span>{rs(i.buy)}</span>
                    <Stepper label={i.name} step={10} value={qty} onChange={(n) => setLines({ ...lines, [i.id]: n })} />
                    <b className="text-right">{rs(i.buy * qty)}</b>
                    <button type="button" aria-label={`Remove ${i.name}`} onClick={() => setLines(Object.fromEntries(Object.entries(lines).filter(([k]) => k !== i.id)))} className="grid size-7 place-items-center rounded-full text-[#62656b] hover:bg-[#ffefc0]"><Icon name="close" className="size-3.5" /></button>
                  </div>
                ))}
                {!rows.length && <p className="py-8 text-center text-[16px] text-[#62656b]">Nothing here yet. Add an item to start.</p>}
              </div>
            </div>
            {rest.length > 0 && (
              <div className="mt-auto pt-5">
                <h3 className="mb-3 text-[17px] font-bold">You may also need</h3>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {rest.slice(0, 4).map((i) => (
                    <button key={i.id} type="button" onClick={() => add(i)} className="ui-tile group p-3 text-left">
                      <Thumb id={i.photo} name={i.name} size={150} className="h-[150px]! w-full! rounded-[14px]!" />
                      <span className="mt-3 block truncate text-[16px] font-bold">{i.name}</span>
                      <span className="block text-[14px] text-[#62656b]">{left(i)}</span>
                      <span className="mt-2 flex justify-between text-[16px]"><b>{rs(i.buy)}</b><span className="ui-link">Add</span></span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </Card>
        </div>
        <Card tone="yellow" className="ui-scroll">
          <h2 className="text-[17px] font-bold">Your order</h2>
          <p className="text-[50px] leading-[58px] font-black tracking-[-0.03em]">{rs(total)}</p>
          <p className={`mb-6 text-[15px] ${muted}`}>{num(count)} items from {supplier}</p>
          <Lines rows={[["Arrives", day(date)], ["Pay by", dueDays ? day(addDays(date, dueDays)).slice(4) : "When it comes"], ["You already owe them", rs(s.owed)]]} />
          <Field label="Note for the supplier" className="mt-6"><Notes value={note} onChange={setNote} rows={4} placeholder="Please deliver before 8 AM" /></Field>
          <div className="mt-3"><FormError>{error}</FormError></div>
          <Foot cancel={() => say("Saved. You can finish it later")} cancelLabel="Save for later"><Btn type="submit">Send order</Btn></Foot>
        </Card>
      </Split>
      {dialog}
    </Screen>
  );
}

export default function Page() {
  return (
    <Suspense>
      <NewOrder />
    </Suspense>
  );
}
