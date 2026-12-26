"use client";

import { notFound, useParams } from "next/navigation";
import { useState } from "react";
import { Confirm, FormDialog } from "@/components/app/dialogs";
import { Btn, Card, CardHead, Fact, Field, Foot, Input, Lines, Notes, Person, Screen, Split, Status, Table, TextLink, Who, muted, useToast } from "@/components/app/kit";
import { cn } from "@/components/ui/cn";
import { BILLS, STAFF, STOPS, day, findShop, rs, slug, stopTone, vehicleOf } from "@/lib/demo/app";

/** What a day's work looks like for each kind of job that isn't driving. */
const WORK: Record<string, [string, string, string][]> = {
  Stock: [["Checked butter cookies", "185 boxes counted", "11:20 AM"], ["Moved milk bread to the front", "14 loaves", "9:45 AM"], ["Checked soft buns", "18 packs counted, running low", "8:30 AM"], ["Counted the cold room", "4 cream cakes left", "7:10 AM"], ["Opened the store", "On time", "5:00 AM"]],
  Packing: [["Packed Malabar Stores", "58 items, BIL-1050", "10:15 AM"], ["Packed Beach Cafe", "42 items, BIL-1052", "9:50 AM"], ["Packed Hill Palace", "64 items, BIL-1049", "9:10 AM"], ["Packed Green Mart", "29 items, BIL-1048", "8:35 AM"], ["Packed Crown Foods", "38 items, BIL-1046", "7:55 AM"]],
};

/** Staff details (Figma 1568:8515). */
export default function StaffDetails() {
  const { id } = useParams<{ id: string }>();
  const say = useToast();
  const s = STAFF.find((x) => slug(x.name) === id);
  const [open, setOpen] = useState<"leave" | "pay" | null>(null);
  const [leave, setLeave] = useState({ from: "2026-12-28", to: "2026-12-28", why: "" });
  const [given, setGiven] = useState("");
  const [paid, setPaid] = useState(false);
  if (!s) notFound();
  const driver = s.job === "Drivers";
  const order = ["Crown Foods", "Sea View Cafe", "Family Mart", "Hill Palace", "Beach Cafe"];
  const stops = STOPS.filter((x) => x.driver === s.short).sort((a, b) => (s.short === "Arun" ? order.indexOf(a.shop) - order.indexOf(b.shop) : 0) || Number(a.status !== "Done") - Number(b.status !== "Done"));
  const done = stops.filter((x) => x.status === "Done").length;
  const phone = s.phone.replace(/\D/g, "");
  // December: Sundays off, plus this week's days off and one earlier leave day.
  const off = [9, ...[...s.week.slice(0, 4)].flatMap((d, i) => (d === "O" ? [21 + i] : []))];
  const state = (d: number) => (d > 24 ? "later" : off.includes(d) ? "leave" : d % 7 === 6 ? "off" : "worked");
  const all = Array.from({ length: 31 }, (_, i) => i + 1);
  const worked = all.filter((d) => state(d) === "worked").length;

  return (
    <Screen title={s.name} sub={`${s.role}, with you since ${s.since}`} back="/staff" action={<Btn href={`/staff/new?edit=${encodeURIComponent(s.name)}`}>Edit</Btn>}>
      <Split className="lg:h-[250px] lg:flex-none">
        <Card tone="yellow" className="flex-row! flex-wrap items-center gap-7 px-7! sm:flex-nowrap">
          <Person id={s.photo} name={s.name} size={176} ring="white" />
          <div className="flex min-w-0 flex-1 basis-full flex-col gap-4 sm:basis-0">
            <div>
              <Status tone={s.leave || given ? "grey" : "green"}>{s.leave ? `On leave, ${s.leave.charAt(0).toLowerCase()}${s.leave.slice(1)}` : "Working now"}</Status>
              <h2 className="mt-1 text-[27px] leading-[34px] font-bold tracking-[-0.01em]">{driver ? `${done} of ${stops.length} stops done today` : s.leave ? "Not here today" : `Came at ${s.came}`}</h2>
              <p className={`text-[15px] ${muted}`}>{given || (driver ? `${vehicleOf(s.short).startsWith("Bike") ? vehicleOf(s.short) : `Van ${vehicleOf(s.short)}`}, ${s.shift}` : s.leave ? s.role : s.shift)}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {(driver ? [[s.short === "Arun" ? "112" : "86", "stops this month"], [s.short === "Arun" ? "98%" : "95%", "on time"], [s.short === "Arun" ? "₹1.9L" : "₹1.1L", "money collected"], [s.short === "Arun" ? "4.8" : "4.6", "rating from shops"]] : [[String(worked), "days this month"], ["96%", "on time"], ["4.7", "rating"]]).map(([v, l]) => <Fact key={l} value={v} label={l} />)}
            </div>
            <div className="flex flex-wrap gap-6"><TextLink href={`tel:+${phone}`}>Call {s.phone}</TextLink><TextLink href={`https://wa.me/${phone}`}>Message</TextLink><TextLink onClick={() => setOpen("leave")}>Give leave</TextLink></div>
          </div>
        </Card>
        <Card tone="dark">
          <h2 className="text-[17px] font-bold">December salary</h2>
          <p className="mb-4 text-[44px] leading-[52px] font-black tracking-[-0.03em]">{rs(s.salary + s.extra)}</p>
          <Lines rows={[["Salary", rs(s.salary)], ["Extra work", rs(s.extra)]]} />
          <Foot><Btn tone="yellow" disabled={paid} onClick={() => setOpen("pay")}>{paid ? "Set for 1 Jan" : "Pay on 1 Jan"}</Btn></Foot>
        </Card>
      </Split>
      <Split>
        <Card className="lg:min-h-0">
          {driver ? (
            <>
              <CardHead title="Stops today" right={<TextLink href="/deliveries">See map</TextLink>} />
              <Table cols="minmax(0,1fr) 90px 56px 100px 110px" head={["Shop", "Time", "Items", "Collected", "Status"]} rowMax={84} rows={stops.map((x) => ({ key: x.id, href: `/deliveries/${x.id}`, cells: [<Who key="s" pic={<Person id={findShop(x.shop)?.photo} name={x.shop} size={40} />} title={x.shop} sub={x.area} />, x.time, x.items, x.status === "Done" ? <b key="c">{rs(x.collected)}</b> : <span key="c">To collect</span>, <Status key="t" tone={stopTone(x.status)}>{x.status}</Status>] }))} />
            </>
          ) : s.leave ? (
            <><CardHead title="Work today" /><p className="m-auto text-[16px] text-[#62656b]">{s.name} is on leave. {s.leave}.</p></>
          ) : s.job === "Billing" ? (
            <>
              <CardHead title="Bills made today" right={<TextLink href="/sales">See all bills</TextLink>} />
              <Table cols="minmax(0,1fr) 110px 100px 90px" rowMax={84} head={["Shop", "Bill", "Time", "r:Amount"]} rows={BILLS.slice(0, 7).map((b) => ({ key: b.no, href: `/sales/${slug(b.no)}`, cells: [<Who key="s" pic={<Person id={findShop(b.shop)?.photo} name={b.shop} size={40} />} title={b.shop} />, b.no, b.time, <b key="a">{rs(b.amount)}</b>] }))} />
            </>
          ) : (
            <>
              <CardHead title="Work today" />
              <Table cols="minmax(0,1fr) 110px" rowMax={84} head={["What they did", "r:When"]} rows={WORK[s.role === "Packing" ? "Packing" : "Stock"].map(([a, b, t]) => ({ key: a, cells: [<Who key="w" title={a} sub={b} />, t] }))} />
            </>
          )}
        </Card>
        <Card className="ui-scroll">
          <CardHead title="December" sub={`${worked} days worked, ${off.length} leave`} />
          <div className="mt-4 grid grid-cols-7 gap-1.5 text-center text-[14px] text-[#62656b]">{["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <span key={i}>{d}</span>)}</div>
          <div className="mt-2 grid flex-1 grid-cols-7 gap-1.5">
            <span />
            {all.map((d) => <span key={d} title={{ worked: "Worked", leave: "Leave", off: "Off", later: "Not yet" }[state(d)]} className={cn("grid max-h-[52px] min-h-[34px] place-items-center rounded-[10px] text-[15px] font-semibold", { worked: "bg-[#fce5a6]", leave: "bg-[#26282c] text-white", off: "bg-[#f1efe8] text-[#8a8c91]", later: "bg-[#f1efe8] text-[#8a8c91]" }[state(d)], d === 24 && "ring-2 ring-[#17181a]")}>{d}</span>)}
          </div>
          <div className="mt-4 flex gap-5 text-[14px] text-[#62656b]">{[["Worked", "#fce5a6"], ["Leave", "#26282c"], ["Off or later", "#f1efe8"]].map(([l, c]) => <span key={l} className="flex items-center gap-2"><i className="size-3 rounded-[4px]" style={{ background: c }} />{l}</span>)}</div>
        </Card>
      </Split>
      <FormDialog open={open === "leave"} onClose={() => setOpen(null)} width={480} title="Give leave" sub={s.name} action="Give leave" onDone={() => { setOpen(null); setGiven(`Leave from ${day(leave.from)}${leave.to > leave.from ? ` to ${day(leave.to)}` : ""}`); say(`Leave given to ${s.name}`); }}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="From"><Input type="date" min="2026-12-24" value={leave.from} onChange={(v) => setLeave({ ...leave, from: v, to: v > leave.to ? v : leave.to })} /></Field>
          <Field label="To"><Input type="date" min={leave.from} value={leave.to} onChange={(v) => setLeave({ ...leave, to: v })} /></Field>
        </div>
        <Field label="Why"><Notes rows={2} value={leave.why} onChange={(v) => setLeave({ ...leave, why: v })} placeholder="Family function" /></Field>
      </FormDialog>
      <Confirm open={open === "pay"} onClose={() => setOpen(null)} title={`Pay ${s.short} on 1 Jan?`} text={`${rs(s.salary + s.extra)} for December. We will remind you that morning, and you can still change it before then.`} yes="Yes, set it" no="Not now" onYes={() => { setPaid(true); say(`Salary for ${s.short} is set for 1 Jan`); }} />
    </Screen>
  );
}
