"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ShopDialog, useDone } from "@/components/app/dialogs";
import { Icon } from "@/components/app/icons";
import { Btn, Card, CardHead, Field, Foot, Input, Lines, Notes, Person, Screen, Select, Split } from "@/components/app/kit";
import { RouteMap } from "@/components/app/RouteMap";
import { cn } from "@/components/ui/cn";
import { BILLS, DRIVERS, TODAY, TOMORROW, billPaid, day, findShop, rs } from "@/lib/demo/app";

const SLOTS = ["6:30 AM to 7:30 AM", "7:30 AM to 8:30 AM", "9:00 AM to 10:00 AM", "11:00 AM to 12:00 PM"];
const LOAD: Record<string, string> = { Arun: "5 stops, van", Ravi: "4 stops, van", Sajid: "5 stops, bike" };

/** Add delivery (Figma 1567:8950). */
function AddDelivery() {
  const params = useSearchParams();
  const billsOf = (name: string) => BILLS.filter((b) => b.shop === name).slice(0, 6);
  const addressOf = (name: string) => `${name}, ${findShop(name)!.area}${name === "Beach Cafe" ? ", near the lighthouse" : ""}`;
  const first = findShop(params.get("customer") ?? "")?.name ?? "Beach Cafe";
  const [shop, setShop] = useState(first);
  const c = findShop(shop)!, bills = billsOf(shop);
  const [no, setNo] = useState(bills[0]?.no ?? "");
  const [date, setDate] = useState(TOMORROW);
  const [slot, setSlot] = useState(SLOTS[0]);
  const [address, setAddress] = useState(addressOf(first));
  const [driver, setDriver] = useState(c.driver);
  const [phone, setPhone] = useState(c.phone);
  const [note, setNote] = useState("");
  const [choosing, setChoosing] = useState(false);
  const { finish, dialog } = useDone("/deliveries", "Back to Deliveries");
  const bill = bills.find((b) => b.no === no);
  const left = bill ? bill.amount - billPaid(bill) : 0;
  const [collect, setCollect] = useState(true);
  const arrive = slot.split(" to ")[0].replace(/:(\d\d)/, (_, m) => `:${String(Number(m) + 20).padStart(2, "0")}`);

  return (
    <Screen title="Add delivery" sub="Send an order to a shop" back="/deliveries" onSubmit={() => finish("Delivery saved", `${driver.split(" ")[0]} brings it to ${shop} on ${day(date)}, about ${arrive}.`)}>
      <Split>
        <Card className="ui-scroll gap-4">
          <CardHead title="What are you sending" />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5"><span className="text-[15px] font-medium">Shop</span><button type="button" onClick={() => setChoosing(true)} className="ui-input text-left"><Person id={c.photo} name={shop} size={28} /><span className="flex-1 truncate">{shop}</span><Icon name="chevron" className="size-4" /></button></div>
            <Field label="Bill"><Select value={bill ? `${bill.no}, ${bill.items} items` : "No bill yet"} onChange={(v) => setNo(v.split(",")[0])} options={bills.length ? bills.map((b) => `${b.no}, ${b.items} items`) : ["No bill yet"]} /></Field>
            <Field label="Day"><Input type="date" min={TODAY} value={date} onChange={setDate} /></Field>
            <Field label="Time"><Select value={slot} onChange={setSlot} options={SLOTS} /></Field>
          </div>
          <Field label="Address"><Input value={address} onChange={setAddress} icon="pin" /></Field>
          <div className="flex flex-col gap-1.5">
            <span className="text-[15px] font-medium">Who will deliver it</span>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Who will deliver it">
              {DRIVERS.map((d) => (
                <button key={d.name} type="button" role="radio" aria-checked={driver === d.name} onClick={() => setDriver(d.name)} className={cn("ui-tile flex flex-col items-center p-4", driver === d.name && "border-[#26282c]! bg-[#ffefc0]!")}>
                  <Person id={d.photo} name={d.name} size={64} /><b className="mt-3 text-[16px]">{d.name}</b><span className="text-[14px] text-[#62656b]">{LOAD[d.short]}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Collect money"><Select value={collect && left ? `${rs(left)} in cash or UPI` : "Nothing to collect"} onChange={(v) => setCollect(v !== "Nothing to collect")} options={left ? [`${rs(left)} in cash or UPI`, "Nothing to collect"] : ["Nothing to collect"]} /></Field>
            <Field label="Shop phone"><Input type="tel" value={phone} onChange={setPhone} /></Field>
          </div>
          <Field label="Note for the driver"><Notes rows={2} value={note} onChange={setNote} placeholder="Ring the side bell, the front opens at 8" /></Field>
        </Card>
        <Card tone="dark" className="ui-scroll gap-5">
          <div className="relative h-[230px] shrink-0 overflow-hidden rounded-[16px]">
            <RouteMap w={302} h={250} dx={-120} dy={-20} label={`Route from CAFCO to ${shop}`} routes={[{ x: 80, y: 58, color: "#fac02e", d: "M0 132C40 112 50 52 100 42C130 36 140 12 156 0" }]} dots={[{ x: 236, y: 58, color: "#fac02e", n: 6 }]} pins={[{ x: 80, y: 192, name: "CAFCO", dark: true }]} />
          </div>
          <h2 className="text-[27px] leading-[34px] font-bold tracking-[-0.01em]">{shop}</h2>
          <Lines rows={[["Driver", driver], ["Arrives about", arrive], ["Distance", "6 km"], ["Items", bill?.items ?? 0], ["Collect", collect ? rs(left) : "₹0", "yellow"]]} />
          <Foot cancel="/deliveries"><Btn tone="yellow" type="submit">Add delivery</Btn></Foot>
        </Card>
      </Split>
      <ShopDialog open={choosing} onClose={() => setChoosing(false)} value={shop} onPick={(n) => { const s = findShop(n)!; setShop(n); setNo(billsOf(n)[0]?.no ?? ""); setAddress(addressOf(n)); setPhone(s.phone); setDriver(s.driver); }} />
      {dialog}
    </Screen>
  );
}

export default function Page() {
  return (
    <Suspense>
      <AddDelivery />
    </Suspense>
  );
}
