"use client";

import { notFound, useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Confirm, FormDialog, TimeDialog } from "@/components/app/dialogs";
import { Btn, Card, CardHead, Lines, Pick, Screen, Split, Steps, TextLink, Thumb, muted, useToast } from "@/components/app/kit";
import { RouteMap } from "@/components/app/RouteMap";
import { BILLS, DRIVERS, STOPS, billLines, billPaid, findItem, findShop, rs, slug, staffBy, units, vehicleOf } from "@/lib/demo/app";

/** Delivery details (Figma 1567:9432). */
export default function DeliveryPage() {
  const { id } = useParams<{ id: string }>();
  const say = useToast();
  const router = useRouter();
  const s = STOPS.find((x) => x.id === id);
  const [done, setDone] = useState(s?.status === "Done");
  const [driver, setDriver] = useState(s?.driver ?? "");
  const [time, setTime] = useState(s?.time ?? "");
  const [asked, setAsked] = useState(id === "beach-cafe");
  const [open, setOpen] = useState<"time" | "driver" | "cancel" | null>(null);
  const [pick, setPick] = useState(driver);
  if (!s) notFound();
  const c = findShop(s.shop)!;
  const bill = BILLS.find((b) => b.no === s.bill);
  const lines = bill ? billLines(bill) : billLines({ no: "", shop: s.shop, time: "", items: s.items, amount: 0, status: "Paid" });
  const left = bill && !done ? bill.amount - billPaid(bill) : 0;
  const near = s.status === "On the way";
  const d = staffBy(driver)!;

  return (
    <Screen title={s.shop} sub={done ? `${s.area}, delivered` : `${s.area}, arriving about ${time}`} back="/deliveries" action={<Btn icon="phone" href={`tel:${d.phone.replace(/\s/g, "")}`}>Call {driver}</Btn>}>
      <Split>
        <div className="flex min-w-0 flex-col gap-4 lg:min-h-0">
          <Card className="shrink-0 overflow-hidden p-0! max-lg:h-[280px] lg:h-[430px]" label="Map">
            <RouteMap
              h={430}
              scale={1.27}
              dx={-60}
              label={`${driver}'s route to ${s.shop}`}
              routes={[
                { x: 190, y: 190, color: "#fac02e", d: "M0 124C60 120 110 84 160 70C220 54 260 40 320 0" },
                { x: 510, y: 110, color: "#17181a", dashed: !done, d: "M0 80C50 50 90 20 150 0" },
              ]}
              pins={[{ x: 190, y: 314, name: "CAFCO", dark: true }, { x: 676, y: 96, name: s.shop, dark: true }, done ? { x: 640, y: 150, name: driver, photo: d.photo } : { x: 510, y: 190, name: "", photo: d.photo }]}
            />
            <div className="absolute top-3.5 left-3.5 rounded-[18px] bg-white p-[12px_18px] shadow-[0_6px_16px_#3d2b0f1f]"><h2 className="text-[19px] leading-7 font-bold">{done ? "Delivered" : near ? "10 minutes away" : `Next, about ${time}`}</h2><p className={`text-[14px] ${muted}`}>{done ? `${s.items} items, all given` : near ? "3 km left to go" : `${driver} finishes other stops first`}</p></div>
          </Card>
          <Card className="ui-scroll flex-1">
            <CardHead title="What's in the box" sub={`${s.items} items${bill ? `, bill ${bill.no}` : ""}`} right={bill && <TextLink href={`/sales/${slug(bill.no)}`}>See bill</TextLink>} />
            <div className="mt-4 grid flex-1 grid-cols-2 gap-3 sm:grid-cols-4">
              {lines.map((l) => <div key={l.name} className="ui-tile flex flex-col justify-between p-3"><Thumb id={findItem(l.name).id} size={150} className="min-h-[90px]! h-0! w-full! flex-1 rounded-[14px]!" /><div className="pt-3"><p className="truncate text-[16px] font-bold">{l.name}</p><p className={`text-[14px] ${muted}`}>{l.qty} {units(findItem(l.name), l.qty)}</p></div></div>)}
            </div>
          </Card>
        </div>
        <div className="flex min-w-0 flex-col gap-4 lg:min-h-0">
          {asked && !done && (
            <Card tone="yellow" className="shrink-0 gap-2">
              <CardHead title="They want it at 12:30" />
              <p className={`text-[15px] leading-6 ${muted}`}>Beach Cafe is the last stop for Arun, so no other shop has to wait.</p>
              <div className="mt-3 flex items-center gap-6"><Btn onClick={() => setOpen("time")}>Change time</Btn><TextLink onClick={() => { setAsked(false); say("Keeping 11:30 AM"); }}>Keep 11:30</TextLink></div>
            </Card>
          )}
          <Card className="ui-scroll flex-1 gap-5">
            <CardHead title="Trip so far" />
            <Steps
              items={[
                { title: "Packed", sub: "9:50 AM by Joseph" },
                { title: "Left the shop", sub: `10:55 AM with ${driver}`, done: done || near },
                { title: "Near the shop", sub: near || done ? "11:20 AM" : "Next", done: done || near },
                { title: "Delivered", sub: done ? (s.status === "Done" ? s.time : "Just now") : `About ${time}`, done },
              ].map((x) => (s.status === "Done" ? { ...x, sub: x.title === "Delivered" ? s.time : "Done" } : x))}
            />
            <Lines rows={[[done ? "Collected" : "Collect", rs(done ? s.collected || (bill && s.status !== "Done" ? bill.amount - billPaid(bill) : 0) : left)], ["Owner", c.owner], ["Phone", c.phone], [vehicleOf(driver).startsWith("Bike") ? "Bike" : "Van", vehicleOf(driver).replace("Bike, ", "")]]} />
            {!done && <div className="mt-auto flex flex-wrap gap-x-5 gap-y-2 pt-2"><TextLink onClick={() => { setDone(true); say(`${s.shop} marked as delivered`); }}>Mark delivered</TextLink><TextLink onClick={() => { setPick(driver); setOpen("driver"); }}>Change driver</TextLink><TextLink tone="red" onClick={() => setOpen("cancel")}>Cancel</TextLink></div>}
          </Card>
        </div>
      </Split>
      <TimeDialog open={open === "time"} onClose={() => setOpen(null)} shop={s.shop} onPick={(t) => { setTime(t); setAsked(false); say(`Moved to ${t}`); }} />
      <FormDialog open={open === "driver"} onClose={() => setOpen(null)} width={480} title="Change driver" sub={`Who takes it to ${s.shop}?`} action="Save" onDone={() => { setDriver(pick); setOpen(null); say(`${pick} takes this delivery now`); }}>
        <div className="flex flex-col gap-2.5">{DRIVERS.map((x) => <Pick key={x.name} on={pick === x.short} onClick={() => setPick(x.short)} title={x.name} sub={x.role} />)}</div>
      </FormDialog>
      <Confirm open={open === "cancel"} onClose={() => setOpen(null)} title="Cancel this delivery?" text={`${driver} will bring the ${s.items} items back to the shop. You cannot undo this.`} yes="Yes, cancel delivery" no="Keep delivery" onYes={() => { say("Delivery cancelled"); router.push("/deliveries"); }} />
    </Screen>
  );
}
