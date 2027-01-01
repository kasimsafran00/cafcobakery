"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { ShopDialog, useDone } from "@/components/app/dialogs";
import { Icon } from "@/components/app/icons";
import { Btn, Card, CardHead, Field, Foot, FormError, Input, Lines, Person, Screen, Split, Stepper, TextLink, Thumb, Who, muted } from "@/components/app/kit";
import { cn } from "@/components/ui/cn";
import { useInventory } from "@/lib/demo/inventoryStore";
import { BILLS, TODAY, TOMORROW, billLines, day, findItem, findShop, num, rs, units, type Item } from "@/lib/demo/app";

type Line = { id: string; qty: number };
const START: Line[] = [{ id: "milk-bread", qty: 60 }, { id: "soft-buns", qty: 40 }, { id: "egg-puffs", qty: 50 }, { id: "croissants", qty: 20 }, { id: "cream-cake", qty: 2 }];
const PAY = [
  { id: "Pay later", note: () => "Due on 8 Jan" },
  { id: "Cash", note: (driver: string) => `${driver} collects it` },
  { id: "UPI", note: () => "They pay now" },
];

/** New bill (Figma 1565:7353). */
function NewBill() {
  const params = useSearchParams();
  const { items } = useInventory();
  const old = BILLS.find((b) => b.no === params.get("edit"));
  const no = old?.no ?? "BIL-1053";
  const from = findShop(old?.shop ?? params.get("customer") ?? "");
  const usual = (name: string): Line[] => (findShop(name)?.usual ?? []).map(([n, qty]) => ({ id: items.find((i) => i.name === n)?.id ?? "", qty })).filter((l) => l.id);
  const [shop, setShop] = useState(from?.name ?? "Hill Palace");
  const [lines, setLines] = useState<Line[]>(() => (old ? billLines(old).map((l) => ({ id: findItem(l.name).id, qty: l.qty })) : from ? usual(from.name) : START));
  const [date, setDate] = useState(TOMORROW);
  const [time, setTime] = useState(from?.time ?? "6:30 AM");
  const [pay, setPay] = useState("Pay later");
  const [choosing, setChoosing] = useState(false);
  const [find, setFind] = useState<string | null>(null);
  const [error, setError] = useState("");
  const { finish, dialog } = useDone("/sales", "Back to bills");
  const c = findShop(shop)!;

  const rows = lines.map((l) => ({ ...l, item: items.find((i) => i.id === l.id)! })).filter((l) => l.item);
  const sum = rows.reduce((s, l) => s + l.item.sell * l.qty, 0);
  const tax = Math.round(sum * 0.05);
  const count = rows.reduce((s, l) => s + l.qty, 0);
  const hits = useMemo(() => {
    const n = (find ?? "").trim().toLowerCase();
    return items.filter((i) => !lines.some((l) => l.id === i.id) && `${i.name} ${i.type}`.toLowerCase().includes(n)).slice(0, 6);
  }, [find, items, lines]);
  const setQty = (id: string, qty: number) => setLines((o) => o.map((l) => (l.id === id ? { ...l, qty } : l)));
  const add = (i: Item) => {
    setLines((o) => [...o, { id: i.id, qty: 10 }]);
    setFind(null);
    setError("");
  };
  const stock = (i: Item) => (i.id === "milk-bread" ? `${i.qty} left, more tomorrow` : `${num(i.qty)} ${units(i, i.qty)} left`);

  return (
    <Screen
      title={old ? "Edit bill" : "New bill"}
      sub={old ? `${no} for ${shop}` : `${no}, ${day(TODAY)}`}
      back={old ? `/sales/${no.toLowerCase()}` : "/sales"}
      onSubmit={() => {
        if (!count) return setError("Add at least one item.");
        finish("Bill saved", `${no} for ${shop}, ${rs(sum + tax)}. Delivery is ${date === TOMORROW ? "tomorrow" : `on ${day(date)}`} at ${time}.`);
      }}
    >
      <Split>
        <div className="flex min-w-0 flex-col gap-4 lg:min-h-0">
          <Card className="shrink-0 gap-3.5">
            <CardHead title="Who is it for" />
            <div className="grid gap-4 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,0.8fr)]">
              <div className="flex flex-col gap-1.5">
                <span className="text-[15px] font-medium">Shop</span>
                <button type="button" onClick={() => setChoosing(true)} className="ui-input text-left"><Person id={c.photo} name={shop} size={28} /><span className="flex-1 truncate">{shop}</span><Icon name="chevron" className="size-4" /></button>
              </div>
              <Field label="Deliver on"><Input type="date" min={TODAY} value={date} onChange={setDate} /></Field>
              <Field label="Time"><Input value={time} onChange={setTime} icon="clock" /></Field>
            </div>
          </Card>
          <Card className="min-h-0 lg:flex-1">
            <div className="relative">
              <CardHead title="Items" right={<TextLink onClick={() => setFind(find === null ? "" : null)}>{find === null ? "Add item" : "Close"}</TextLink>} />
              {find !== null && (
                <div className="fx-pop absolute top-9 right-0 z-10 w-full rounded-[18px] bg-white p-2.5 shadow-[0_12px_32px_#3d2b0f33] sm:w-[340px]">
                  <Input autoFocus value={find} onChange={setFind} placeholder="Search items" icon="search" aria-label="Search items" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (hits[0]) add(hits[0]); } if (e.key === "Escape") setFind(null); }} />
                  <div className="mt-1.5 flex flex-col">
                    {hits.map((i) => (
                      <button key={i.id} type="button" onClick={() => add(i)} className="ui-row ui-row-go px-2 py-1.5 text-left"><Who pic={<Thumb id={i.photo} name={i.name} size={36} />} title={i.name} sub={stock(i)} right={<b className="text-[15px]">{rs(i.sell)}</b>} /></button>
                    ))}
                    {!hits.length && <p className="p-3 text-[15px] text-[#62656b]">{find ? "No items match." : "Every item is already on this bill."}</p>}
                  </div>
                </div>
              )}
            </div>
            <div className="ui-scroll mt-3 flex min-h-[120px] flex-1 flex-col overflow-x-auto">
              <div className="flex min-w-[560px] flex-1 flex-col">
                <div className="sticky top-0 z-1 grid grid-cols-[minmax(0,1fr)_64px_120px_84px_28px] gap-3 rounded-[10px] bg-[#f4f4f2] px-3 py-1.5 text-[14px] text-[#62656b]"><span>Item</span><span>Price</span><span>How many</span><span className="text-right">Total</span><span /></div>
                {rows.map((l) => (
                  <div key={l.id} className="ui-row grid py-1 sm:max-h-[82px] sm:py-0 min-h-[60px] flex-1 grid-cols-[minmax(0,1fr)_64px_120px_84px_28px] items-center gap-3 px-3 text-[16px]">
                    <Who pic={<Thumb id={l.item.photo} name={l.item.name} size={46} />} title={l.item.name} sub={stock(l.item)} />
                    <span>{rs(l.item.sell)}</span>
                    <Stepper label={l.item.name} value={l.qty} onChange={(n) => setQty(l.id, n)} />
                    <b className="text-right">{rs(l.item.sell * l.qty)}</b>
                    <button type="button" aria-label={`Remove ${l.item.name}`} onClick={() => setLines((o) => o.filter((x) => x.id !== l.id))} className="grid size-7 place-items-center rounded-full text-[#62656b] hover:bg-[#ffefc0] hover:text-[#17181a]"><Icon name="close" className="size-3.5" /></button>
                  </div>
                ))}
                {!rows.length && <p className="py-10 text-center text-[16px] text-[#62656b]">No items yet. Press Add item to start.</p>}
              </div>
            </div>
            <Who className="mt-3 rounded-[16px] bg-[#fff9e8] p-[12px_16px]" title="Same as last time?" sub={`${shop} usually buys ${c.usual.map(([n]) => n.toLowerCase()).join(", ")}`} right={<TextLink onClick={() => { setLines(usual(shop)); setError(""); }}>Add usual order</TextLink>} />
          </Card>
        </div>
        <Card tone="dark" className="ui-scroll">
          <h2 className="text-[17px] font-bold">Bill total</h2>
          <p className="text-[50px] leading-[58px] font-black tracking-[-0.03em]">{rs(sum + tax)}</p>
          <p className={`text-[15px] ${muted}`}>{num(count)} items, tax included</p>
          <Lines className="mt-5 border-t border-[#33363b] pt-5" rows={[["Items", rs(sum)], ["Tax (5%)", rs(tax)], [`${shop} already owes`, rs(c.owes), "yellow"]]} />
          <h3 className="mt-6 mb-3 text-[17px] font-bold">How will they pay?</h3>
          <div className="flex flex-col gap-2.5" role="radiogroup" aria-label="How will they pay">
            {PAY.map((p) => (
              <button key={p.id} type="button" role="radio" aria-checked={pay === p.id} onClick={() => setPay(p.id)} className={cn("flex items-center rounded-[16px] p-[11px_16px] text-left transition-colors", pay === p.id ? "bg-[#3e4147]" : "bg-[#2a2c31] hover:bg-[#34373d]")}>
                <span className="flex-1"><b className="block text-[16px]">{p.id}</b><span className={`text-[14px] ${muted}`}>{p.note(c.driver.split(" ")[0])}</span></span>
                {pay === p.id && <span className="fx-pop grid size-[22px] place-items-center rounded-full bg-[#fac02e] text-[#17181a]"><Icon name="check" className="size-3" /></span>}
              </button>
            ))}
          </div>
          <div className="mt-3 [&_p]:text-[#ff9d8c]"><FormError>{error}</FormError></div>
          <Foot cancel="/sales"><Btn tone="yellow" type="submit">Save bill</Btn></Foot>
        </Card>
      </Split>
      <ShopDialog open={choosing} onClose={() => setChoosing(false)} value={shop} onPick={(n) => { setShop(n); setTime(findShop(n)!.time); }} />
      {dialog}
    </Screen>
  );
}

export default function Page() {
  return (
    <Suspense>
      <NewBill />
    </Suspense>
  );
}
