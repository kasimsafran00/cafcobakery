"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ShopDialog, useDone } from "@/components/app/dialogs";
import { Icon } from "@/components/app/icons";
import { Btn, Card, CardHead, Choices, Field, Foot, FormError, Input, Lines, Notes, Person, Pick, Screen, Select, Split, SwitchRow, Who } from "@/components/app/kit";
import { STAFF, TODAY, day, findShop, openBills, rs } from "@/lib/demo/app";

const HOW = ["Cash", "UPI", "Bank", "Cheque"] as const;
const REF: Record<string, string> = { UPI: "UPI number", Bank: "Bank number", Cheque: "Cheque number" };

/** Add payment (Figma 1567:7353). */
function AddPayment() {
  const params = useSearchParams();
  const from = params.get("from");
  const back = from?.startsWith("/") && !from.startsWith("//") ? from : "/collections";
  const start = findShop(params.get("customer") ?? "")?.name ?? "Sunrise";
  const [shop, setShop] = useState(start);
  const [sel, setSel] = useState<string[]>(() => openBills(start).slice(0, 1).map((b) => b.no));
  const [choosing, setChoosing] = useState(false);
  const [part, setPart] = useState<"Full" | "Half" | "Other amount">("Full");
  const [other, setOther] = useState("");
  const [how, setHow] = useState<(typeof HOW)[number]>("UPI");
  const [date, setDate] = useState(TODAY);
  const [ref, setRef] = useState("");
  const [who, setWho] = useState("Ameen M.");
  const [notes, setNotes] = useState("");
  const [receipt, setReceipt] = useState(true);
  const [error, setError] = useState("");
  const { finish, dialog } = useDone(back, back === "/collections" ? "Back to Collections" : "Done");
  const c = findShop(shop)!, bills = openBills(shop);
  const full = bills.filter((b) => sel.includes(b.no)).reduce((t, b) => t + b.amount, 0);
  const amount = !bills.length || part === "Other amount" ? Number(other) || 0 : part === "Half" ? full / 2 : full;

  return (
    <Screen
      title="Add payment"
      sub="A shop paid you"
      back={back}
      onSubmit={() => {
        if (!amount) return setError(bills.length ? "Choose a bill, or write the amount." : "Write the amount they paid.");
        if (bills.length && amount > c.owes) return setError(`${shop} owes only ${rs(c.owes)}.`);
        finish("Payment saved", `${rs(amount)} from ${shop} by ${how}.${receipt ? " We sent them a receipt." : ""}`);
      }}
    >
      <Split>
        <Card className="ui-scroll gap-5">
          <CardHead title="Payment details" />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5"><span className="text-[15px] font-medium">Shop</span><button type="button" onClick={() => setChoosing(true)} className="ui-input text-left"><Person id={c.photo} name={shop} size={28} /><span className="flex-1 truncate">{shop}</span><Icon name="chevron" className="size-4" /></button></div>
            <Field label="Paid on"><Input type="date" max={TODAY} value={date} onChange={setDate} /></Field>
          </div>
          <Group title="Which bills did they pay">
            {bills.length ? (
              <div className="flex flex-col gap-2.5">{bills.map((b) => <Pick key={b.no} on={sel.includes(b.no)} onClick={() => { setSel(sel.includes(b.no) ? sel.filter((x) => x !== b.no) : [...sel, b.no]); setError(""); }} title={b.no} sub={b.note} right={rs(b.amount)} />)}</div>
            ) : (
              <p className="rounded-[16px] bg-[#f6f4ee] p-4 text-[15px]">{shop} has no open bills. You can still save money they paid early.</p>
            )}
          </Group>
          <Group title="How much">
            {bills.length > 0 && <Choices label="How much" options={["Full", "Half", "Other amount"] as const} value={part} onChange={setPart} />}
            {(part === "Other amount" || !bills.length) && <div className="mt-2.5"><Input digits prefix="₹" value={other} onChange={setOther} placeholder="Amount they paid" aria-label="Amount they paid" /></div>}
          </Group>
          <Group title="How did they pay"><Choices label="How did they pay" options={HOW} value={how} onChange={setHow} /></Group>
          <div className="grid gap-4 sm:grid-cols-2">
            {REF[how] && <Field label={REF[how]}><Input value={ref} onChange={setRef} placeholder="4358 7716 0032" /></Field>}
            <Field label="Who took it"><Select value={who} onChange={setWho} options={["Ameen M.", ...STAFF.filter((s) => !s.leave).map((s) => s.name)]} /></Field>
          </div>
          <Field label="Notes"><Notes rows={2} value={notes} onChange={setNotes} placeholder="Anything to remember" /></Field>
        </Card>
        <Card tone="yellow" className="ui-scroll">
          <h2 className="text-[17px] font-bold">You received</h2>
          <p className="text-[50px] leading-[58px] font-black tracking-[-0.03em]">{rs(amount)}</p>
          <Who className="mt-4 rounded-[18px] bg-white p-3.5" pic={<Person id={c.photo} name={shop} size={46} />} title={shop} sub={<span className="text-[#62656b]">{c.owner} by {how}, {date === TODAY ? "today" : day(date)}</span>} />
          <Lines className="my-5" rows={[["They owed", rs(c.owes)], ["Paid now", rs(amount)], ["Still to pay", rs(Math.max(0, c.owes - amount))]]} />
          <div className="rounded-[16px] bg-[#fff9e8] p-[12px_14px]"><SwitchRow title="Send a receipt" sub="On WhatsApp" on={receipt} onChange={setReceipt} /></div>
          <div className="mt-3"><FormError>{error}</FormError></div>
          <Foot cancel={back}><Btn type="submit">Save payment</Btn></Foot>
        </Card>
      </Split>
      <ShopDialog open={choosing} onClose={() => setChoosing(false)} value={shop} onPick={(n) => { setShop(n); setSel(openBills(n).slice(0, 1).map((b) => b.no)); setPart("Full"); setError(""); }} />
      {dialog}
    </Screen>
  );
}
function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return <div><h3 className="mb-2.5 text-[17px] font-bold">{title}</h3>{children}</div>;
}

export default function Page() {
  return (
    <Suspense>
      <AddPayment />
    </Suspense>
  );
}
