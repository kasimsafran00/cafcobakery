"use client";

import { notFound, useParams, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Confirm } from "@/components/app/dialogs";
import { Btn, Card, CardHead, Field, Lines, Notes, Screen, Select, Split, Status, Stepper, Steps, TextLink, Thumb, Who, muted, useToast } from "@/components/app/kit";
import { SUPPLIERS, findItem, num, orderTone, rs, slug, units } from "@/lib/demo/app";
import { setOrders, useOrders } from "@/lib/demo/orders";

/** Order details (Figma 1565:9054). */
export default function OrderPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const say = useToast();
  const { orders, approved } = useOrders();
  const o = orders.find((x) => slug(x.no) === id);
  const state = o?.status;
  const [came, setCame] = useState(o?.qty ?? 0);
  const [bad, setBad] = useState(0);
  const [who, setWho] = useState("Faisal T.");
  const [place, setPlace] = useState("Shelf 4, dry store");
  const [notes, setNotes] = useState("");
  const [photo, setPhoto] = useState("");
  const [cancel, setCancel] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  if (leaving) return null;
  if (!o || !state) notFound();
  const i = findItem(o.item);
  const s = SUPPLIERS.find((x) => x.name === o.supplier)!;
  const here = state === "Received", waiting = state === "To approve";
  const justSent = state === "On the way" && approved.some((x) => x.no === o.no);
  const arrives = o.when === "25 Dec" ? "Fri 25 Dec, 9:00 AM" : o.when;

  return (
    <Screen
      title={o.no}
      sub={here ? `${o.supplier}, came on ${o.when}` : `${o.supplier}, ${waiting ? "waiting for your OK" : `arriving ${o.when === "25 Dec" ? "tomorrow" : `on ${o.when}`}`}`}
      back="/purchases"
      action={
        waiting ? <Btn onClick={() => { setOrders([o.no], "On the way"); say(`${o.no} sent to ${o.supplier}`); }}>Approve order</Btn>
        : here ? <Btn href={`/purchases/new?supplier=${encodeURIComponent(o.supplier)}`}>Order again</Btn>
        : <Btn icon="check" onClick={() => { setOrders([o.no], "Received"); say(`${num(came - bad)} ${units(i, 2)} added to your stock`); }}>Mark as received</Btn>
      }
    >
      <Split>
        <div className="flex min-w-0 flex-col gap-4 lg:min-h-0">
          <Card className="shrink-0 flex-row! flex-wrap gap-6 p-3.5! sm:flex-nowrap lg:h-[260px]">
            <Thumb id={i.id} size={232} className="rounded-[16px]! max-sm:h-[200px]! max-sm:w-full!" />
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 py-2 pr-3">
              <div>
                <Status tone={orderTone(state)}>{state}</Status>
                <h2 className="mt-2 text-[27px] leading-[34px] font-bold tracking-[-0.01em]">{o.title}</h2>
                <p className={`text-[16px] ${muted}`}>{rs(o.amount / o.qty)} a {i.unit[0]}</p>
              </div>
              <Lines className="max-w-[420px]" rows={[["Ordered on", waiting ? "Not sent yet" : justSent ? "Today" : o.no === "PO-0219" ? "22 Dec" : "A few days before"], ["Pay by", o.no === "PO-0219" ? "5 Jan" : `${s.terms === "On delivery" ? "When it comes" : `${s.terms} after it comes`}`], ["Total", rs(o.amount)]]} />
            </div>
          </Card>
          <Card className="ui-scroll flex-1 gap-4">
            <CardHead title={here ? "What came in" : "Check when it arrives"} sub={here ? "Counted and put away" : "Faisal can do this from the phone app"} />
            <div className="overflow-x-auto">
              <div className="min-w-[560px]">
                <div className="grid grid-cols-[minmax(0,1fr)_80px_120px_120px] gap-3 rounded-[10px] bg-[#f4f4f2] px-3 py-1.5 text-[14px] text-[#62656b]"><span>Item</span><span>Ordered</span><span>Came in</span><span>Damaged</span></div>
                <div className="grid min-h-[72px] grid-cols-[minmax(0,1fr)_80px_120px_120px] items-center gap-3 px-3 text-[16px]">
                  <Who pic={<Thumb id={i.id} size={46} />} title={i.name} sub={i.unit[1]} /><span>{num(o.qty)}</span>
                  {here ? <><b>{num(came)}</b><b>{bad}</b></> : <><Stepper label="came in" value={came} onChange={setCame} /><Stepper label="damaged" value={bad} onChange={(n) => setBad(Math.min(n, came))} /></>}
                </div>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Who checked it"><Select value={who} onChange={setWho} options={["Faisal T.", "Joseph O.", "Shibu"]} /></Field>
              <Field label="Put it in"><Select value={place} onChange={setPlace} options={["Shelf 4, dry store", "Shelf 1, front", "Cold room"]} /></Field>
            </div>
            <Field label="Notes"><Notes rows={2} value={notes} onChange={setNotes} placeholder="Anything wrong with the boxes?" /></Field>
            <Who className="ui-tile p-[12px_16px]" title="Supplier bill" sub={photo || "Take a photo of the paper bill to keep it safe"} right={<><TextLink onClick={() => file.current?.click()}>{photo ? "Change photo" : "Add photo"}</TextLink><input ref={file} type="file" accept="image/*" hidden onChange={(e) => setPhoto(e.target.files?.[0]?.name ?? "")} /></>} />
          </Card>
        </div>
        <div className="flex min-w-0 flex-col gap-4 lg:min-h-0">
          <Card tone="dark" className="ui-scroll flex-1 gap-6">
            <CardHead title="Where is it now" />
            <Steps
              items={[
                { title: "Order sent", sub: waiting ? "After you approve it" : justSent ? "Just now" : "22 Dec, 10:20 AM", done: !waiting },
                { title: "Supplier said yes", sub: waiting || justSent ? "Usually within an hour" : "22 Dec, 11:05 AM", done: !waiting && !justSent },
                { title: "Packed", sub: waiting || justSent ? "Next" : "23 Dec, 4:00 PM", done: !waiting && !justSent },
                { title: "On the way", sub: waiting || justSent ? "Next" : here ? "Done" : "Today, 1:00 PM", done: !waiting && !justSent },
                { title: here ? "Arrived" : "Arrives", sub: arrives, done: here },
              ]}
            />
          </Card>
          <Card className="shrink-0 gap-4">
            <CardHead title={s.name} sub={s.sells} right={<TextLink href={`/purchases/suppliers/${slug(s.name)}`}>See supplier</TextLink>} />
            <Lines rows={[["Phone", s.phone], ["You owe", rs(s.owed)]]} />
            <div className="flex gap-6 pt-1"><TextLink href={`tel:${s.phone.replace(/\s/g, "")}`}>Call</TextLink><TextLink href={`/purchases/new?supplier=${encodeURIComponent(s.name)}`}>Order again</TextLink>{!here && <TextLink tone="red" onClick={() => setCancel(true)}>Cancel order</TextLink>}</div>
          </Card>
        </div>
      </Split>
      <Confirm open={cancel} onClose={() => setCancel(false)} title="Cancel this order?" text={`${o.supplier} will be told that you don't need ${o.title} any more. You cannot undo this.`} yes="Yes, cancel order" no="Keep order" onYes={() => { setLeaving(true); setOrders([o.no], "Cancelled"); say(`${o.no} cancelled`); router.push("/purchases"); }} />
    </Screen>
  );
}
