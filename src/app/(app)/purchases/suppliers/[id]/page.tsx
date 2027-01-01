"use client";

import { notFound, useParams } from "next/navigation";
import { useState } from "react";
import { FormDialog } from "@/components/app/dialogs";
import { Btn, Card, CardHead, Field, Foot, Input, Lines, Person, Screen, Split, Stat, Status, Table, Tabs, TextLink, Thumb, Who, muted, usePager, useToast } from "@/components/app/kit";
import { SUPPLIERS, findItem, findOrder, orderTone, rs, slug, supplierOrders } from "@/lib/demo/app";
import { useOrders } from "@/lib/demo/orders";

/** Supplier details (Figma 1566:7920). */
export default function SupplierPage() {
  const { id } = useParams<{ id: string }>();
  const say = useToast();
  const s = SUPPLIERS.find((x) => slug(x.name) === id);
  if (!s) notFound();
  const [tab, setTab] = useState<"All" | "Open" | "Received">("All");
  const [edit, setEdit] = useState(false);
  const [c, setC] = useState({ contact: s.contact, phone: s.phone, place: s.place });
  const [draft, setDraft] = useState(c);
  const { apply } = useOrders();
  const all = supplierOrders(s).flatMap((o) => apply([o]).map((x) => (x.status === o.status ? x : { ...x, state: x.status })));
  const list = usePager(all.filter((o) => tab === "All" || (tab === "Open") === (o.status !== "Received")), 7, "orders");
  const toPay = all.find((o) => o.state === "To pay");
  const phone = c.phone.replace(/\D/g, "");
  const pay = `/purchases/pay?supplier=${encodeURIComponent(s.name)}`;

  return (
    <Screen title={s.name} sub={`${s.sells}, with you since ${s.since}`} back="/purchases/suppliers" action={<Btn icon="plus" href={`/purchases/new?supplier=${encodeURIComponent(s.name)}`}>New order</Btn>}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:h-[120px] lg:shrink-0 lg:grid-cols-4">
        <Stat dark label="You owe" value={rs(s.owed)} note={s.owed ? `Pay by ${s.by}` : "All paid"} />
        <Stat label="Bought this month" value={rs(s.month)} note={`${s.orders} ${s.orders === 1 ? "order" : "orders"}`} />
        <Stat label="On time" value={s.onTime} note="last deliveries" />
        <Stat label="You pay in" value={s.terms} note={s.terms === "On delivery" ? "when it comes" : "after delivery"} />
      </div>
      <Split>
        <Card className="lg:min-h-0">
          <CardHead title="Orders" right={<Tabs label="Orders" items={["All", "Open", "Received"] as const} value={tab} onChange={(t) => { setTab(t); list.reset(); }} />} />
          <Table
            cols="minmax(0,1fr) 90px 80px 90px 110px"
            head={["Item", "Order", "Date", "Amount", "Status"]}
            empty="No orders here."
            rows={list.rows.map((o) => ({ key: o.no, href: findOrder(slug(o.no)) ? `/purchases/${slug(o.no)}` : undefined, cells: [<Who key="i" pic={<Thumb id={findItem(o.item).id} size={40} />} title={o.title} />, o.no, o.when, <b key="a">{rs(o.amount)}</b>, <Status key="s" tone={orderTone(o.state)}>{o.state}</Status>] }))}
          />
          {list.foot}
        </Card>
        <div className="flex min-w-0 flex-col gap-4 lg:min-h-0">
          <Card tone="yellow" className="shrink-0">
            <h2 className="text-[17px] font-bold">{s.owed ? `Pay ${s.name}` : "Nothing to pay"}</h2>
            <p className="text-[44px] leading-[52px] font-black tracking-[-0.03em]">{rs(s.owed)}</p>
            <p className={`text-[15px] ${muted}`}>{s.owed ? `For order ${toPay?.no ?? "from last week"}` : "You have paid for everything"}</p>
            <Foot>{s.owed ? <Btn href={pay}>Pay now</Btn> : <Btn href={`/purchases/new?supplier=${encodeURIComponent(s.name)}`}>New order</Btn>}</Foot>
          </Card>
          <Card className="ui-scroll flex-1 gap-4">
            <CardHead title="Contact" />
            <Who pic={<Person id={s.photo} name={c.contact} size={46} />} title={c.contact} sub={s.role} />
            <Lines rows={[["Phone", c.phone], ["Place", c.place], ["Delivers", "Every day, 7 AM"], ["Smallest order", rs(s.min)]]} />
            <div>
              <p className="mb-2 text-[15px] font-bold">What they sell</p>
              <div className="flex gap-2">{s.items.map((n) => <Thumb key={n} id={findItem(n).id} size={56} />)}</div>
            </div>
            <div className="mt-auto flex gap-6 pt-2"><TextLink href={`tel:+${phone}`}>Call</TextLink><TextLink href={`https://wa.me/${phone}`}>Message</TextLink><TextLink onClick={() => { setDraft(c); setEdit(true); }}>Edit</TextLink></div>
          </Card>
        </div>
      </Split>
      <FormDialog open={edit} onClose={() => setEdit(false)} width={480} title="Edit contact" sub={s.name} action="Save" onDone={() => { setC(draft); setEdit(false); say("Contact saved"); }}>
        <Field label="Name"><Input required value={draft.contact} onChange={(v) => setDraft({ ...draft, contact: v })} /></Field>
        <Field label="Phone"><Input required type="tel" value={draft.phone} onChange={(v) => setDraft({ ...draft, phone: v })} /></Field>
        <Field label="Place"><Input value={draft.place} onChange={(v) => setDraft({ ...draft, place: v })} /></Field>
      </FormDialog>
    </Screen>
  );
}
