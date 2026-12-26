"use client";

import Link from "next/link";
import { useState } from "react";
import { FormDialog } from "@/components/app/dialogs";
import { Bar, Btn, Card, CardHead, Field, Foot, Input, Person, Screen, Split, Tabs, TextLink, Thumb, Who, muted, useToast } from "@/components/app/kit";
import { SUPPLIERS, findItem, rs, slug } from "@/lib/demo/app";

const TABS = ["All", "To pay", "Bread", "Cakes", "Snacks"] as const;

/** Suppliers (Figma 1566:7353). */
export default function Suppliers() {
  const say = useToast();
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState(false);
  const [f, setF] = useState({ name: "", phone: "", sells: "" });
  const [extra, setExtra] = useState<{ name: string; phone: string; sells: string }[]>([]);
  const shown = SUPPLIERS.filter((s) => (tab === "All" || (tab === "To pay" ? s.owed > 0 : s.items.some((n) => findItem(n).type === tab))) && `${s.name} ${s.sells}`.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <Screen title="Suppliers" sub={`${6 + extra.length} suppliers, you owe 4 of them`} back="/purchases" search="Search suppliers" onSearch={setQ} action={<Btn icon="plus" onClick={() => setAdding(true)}>Add supplier</Btn>}>
      <Split>
        <Card className="lg:min-h-0">
          <CardHead title="All suppliers" right={<Tabs label="Suppliers" items={TABS} value={tab} onChange={setTab} />} />
          <div className="ui-scroll -mr-3 mt-3 grid flex-1 auto-rows-[minmax(200px,1fr)] gap-3 pr-3 sm:grid-cols-2">
            {tab === "All" && extra.map((s) => (
              <div key={s.name} className="ui-tile flex max-h-[260px] flex-col justify-between p-4">
                <Who pic={<Person name={s.name} size={46} />} title={s.name} sub={s.sells || "New supplier"} />
                <div><b className="text-[27px]">₹0</b><p className={`text-[14px] ${muted}`}>{s.phone}</p></div>
              </div>
            ))}
            {shown.map((s) => (
              <div key={s.name} className="ui-tile ui-tile-go relative flex max-h-[270px] flex-col justify-between p-4">
                <Who pic={<Person name={s.name} size={46} />} title={<Link href={`/purchases/suppliers/${slug(s.name)}`} className="text-[17px] after:absolute after:inset-0 after:rounded-[18px]">{s.name}</Link>} sub={s.sells} right={<div className="flex -space-x-2">{s.items.map((n) => <Thumb key={n} id={findItem(n).id} size={34} className="rounded-full! ring-3 ring-[#f6f4ee]" />)}</div>} />
                <div className="flex items-end justify-between">
                  <div><b className="text-[27px] leading-9">{rs(s.owed)}</b><p className={`text-[14px] ${muted}`}>{s.owed ? `Pay by ${s.by}` : "All paid"}</p></div>
                  <span className="relative flex gap-5"><TextLink href={`/purchases/new?supplier=${encodeURIComponent(s.name)}`} aria-label={`Order from ${s.name}`}>Order</TextLink>{s.owed > 0 && <TextLink href={`/purchases/pay?supplier=${encodeURIComponent(s.name)}`} aria-label={`Pay ${s.name}`}>Pay</TextLink>}</span>
                </div>
              </div>
            ))}
            {!shown.length && <p className="col-span-full py-10 text-center text-[16px] text-[#62656b]">No suppliers match.</p>}
          </div>
        </Card>
        <div className="flex min-w-0 flex-col gap-4 lg:min-h-0">
          <Card tone="dark" className="shrink-0 lg:h-[260px]">
            <h2 className="text-[17px] font-bold">You owe suppliers</h2>
            <p className="text-[50px] leading-[58px] font-black tracking-[-0.03em]">₹38,200</p>
            <p className={`text-[15px] ${muted}`}>Malabar Foods is first, by 26 Dec</p>
            <Foot><Btn tone="yellow" href="/purchases/pay?supplier=Malabar%20Foods">Pay ₹12,400 now</Btn></Foot>
          </Card>
          <Card className="ui-scroll flex-1">
            <CardHead title="Bought this month" sub="₹2.04L from 6 suppliers" />
            <ul className="mt-4 flex flex-1 flex-col justify-between gap-3">
              {[...SUPPLIERS].sort((a, b) => b.month - a.month).map((s, i) => (
                <li key={s.name}><div className="mb-2 flex justify-between text-[16px]"><span>{s.name}</span><b>{rs(s.month)}</b></div><Bar value={(s.month / 62000) * 100} color={i ? "#26282c" : "#fac02e"} /></li>
              ))}
            </ul>
          </Card>
        </div>
      </Split>
      <FormDialog open={adding} onClose={() => setAdding(false)} title="Add supplier" sub="Someone new that you buy from" action="Add supplier" onDone={() => { setExtra([{ ...f, name: f.name.trim() }, ...extra]); setAdding(false); setTab("All"); say(`${f.name.trim()} added`); setF({ name: "", phone: "", sells: "" }); }}>
        <Field label="Supplier name"><Input required value={f.name} onChange={(v) => setF({ ...f, name: v })} placeholder="City Bread House" /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Phone"><Input required type="tel" value={f.phone} onChange={(v) => setF({ ...f, phone: v })} placeholder="+91 98470 00000" /></Field>
          <Field label="What they sell"><Input value={f.sells} onChange={(v) => setF({ ...f, sells: v })} placeholder="Bread and buns" /></Field>
        </div>
      </FormDialog>
    </Screen>
  );
}
