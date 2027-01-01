"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useRef, useState } from "react";
import { useDone } from "@/components/app/dialogs";
import { Btn, Card, CardHead, Choices, Field, Foot, FormError, Input, Lines, Pick, Screen, Select, Split, TextLink, Who, muted } from "@/components/app/kit";
import { SUPPLIERS, TODAY, day, rs, supplierOrders } from "@/lib/demo/app";

const HOW = ["UPI", "Cash", "Bank", "Cheque"] as const;
const REF: Record<string, string> = { UPI: "UPI number", Bank: "Bank number", Cheque: "Cheque number" };

/** Pay supplier (Figma 1566:8479). */
function Pay() {
  const params = useSearchParams();
  const owing = SUPPLIERS.filter((s) => s.owed);
  const [name, setName] = useState(owing.find((s) => s.name === params.get("supplier"))?.name ?? owing[0].name);
  const s = owing.find((x) => x.name === name)!;
  const orders = supplierOrders(s);
  const due = orders.find((o) => o.state === "To pay");
  const next = orders.find((o) => o.status === "On the way");
  const options = [
    { id: "due", title: due && due.amount === s.owed ? due.title : "What you owe now", sub: due && due.amount === s.owed ? `${due.no}, came on ${due.when}` : `Pay by ${s.by}`, amount: s.owed },
    ...(next ? [{ id: "next", title: next.title, sub: `${next.no}, not here yet`, amount: next.amount }] : []),
  ];
  const [sel, setSel] = useState<string[]>(["due"]);
  const [part, setPart] = useState<"All" | "Half" | "Other amount">("All");
  const [other, setOther] = useState("");
  const [how, setHow] = useState<(typeof HOW)[number]>("UPI");
  const [date, setDate] = useState(TODAY);
  const [ref, setRef] = useState("");
  const [photo, setPhoto] = useState("");
  const [error, setError] = useState("");
  const file = useRef<HTMLInputElement>(null);
  const { finish, dialog } = useDone("/purchases", "Back to Purchases");
  const full = options.filter((o) => sel.includes(o.id)).reduce((t, o) => t + o.amount, 0);
  const amount = part === "All" ? full : part === "Half" ? full / 2 : Number(other) || 0;

  return (
    <Screen
      title="Pay supplier"
      sub="Save a payment you made"
      back="/purchases"
      onSubmit={() => {
        if (!amount) return setError("Choose what you are paying for.");
        if (amount > full) return setError(`That is more than the ${rs(full)} you chose.`);
        finish("Supplier paid", `${rs(amount)} to ${name} by ${how}.${amount < full ? ` ${rs(full - amount)} is left to pay.` : ""}`);
      }}
    >
      <Split>
        <Card className="ui-scroll gap-5">
          <CardHead title="Payment details" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Supplier"><Select value={name} onChange={(v) => { setName(v); setSel(["due"]); }} options={owing.map((x) => x.name)} /></Field>
            <Field label="Paid on"><Input type="date" max={TODAY} value={date} onChange={setDate} /></Field>
          </div>
          <Group title="What are you paying for">
            <div className="flex flex-col gap-2.5">{options.map((o) => <Pick key={o.id} on={sel.includes(o.id)} onClick={() => { setSel(sel.includes(o.id) ? sel.filter((x) => x !== o.id) : [...sel, o.id]); setError(""); }} title={o.title} sub={o.sub} right={rs(o.amount)} />)}</div>
          </Group>
          <Group title="How much">
            <Choices label="How much" options={["All", "Half", "Other amount"] as const} value={part} onChange={setPart} />
            {part === "Other amount" && <div className="mt-2.5"><Input autoFocus digits prefix="₹" value={other} onChange={setOther} placeholder="Amount you paid" aria-label="Amount you paid" /></div>}
          </Group>
          <Group title="How did you pay"><Choices label="How did you pay" options={HOW} value={how} onChange={setHow} /></Group>
          <div className="grid gap-4 sm:grid-cols-2">
            {REF[how] && <Field label={REF[how]}><Input value={ref} onChange={setRef} placeholder="4358 2207 9914" /></Field>}
            <Field label="Paid by"><Select value="Ameen M." onChange={() => {}} options={["Ameen M."]} /></Field>
          </div>
          <Who className="ui-tile p-[12px_16px]" title="Payment photo" sub={photo || "A screenshot or the paper slip"} right={<><TextLink onClick={() => file.current?.click()}>{photo ? "Change photo" : "Add photo"}</TextLink><input ref={file} type="file" accept="image/*" hidden onChange={(e) => setPhoto(e.target.files?.[0]?.name ?? "")} /></>} />
        </Card>
        <Card tone="dark" className="ui-scroll">
          <h2 className="text-[17px] font-bold">You are paying</h2>
          <p className="text-[50px] leading-[58px] font-black tracking-[-0.03em]">{rs(amount)}</p>
          <p className="mt-3 text-[19px] font-bold">{name}</p>
          <p className={`text-[15px] ${muted}`}>By {how}, {date === TODAY ? "today" : day(date)}</p>
          <Lines className="mt-5 border-t border-[#33363b] pt-5" rows={[["You owed", rs(full)], ["Paying now", rs(amount)], ["Left to pay", rs(Math.max(0, full - amount)), "yellow"]]} />
          <div className="mt-3 [&_p]:text-[#ff9d8c]"><FormError>{error}</FormError></div>
          <Foot cancel="/purchases"><Btn tone="yellow" type="submit">Save payment</Btn></Foot>
        </Card>
      </Split>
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
      <Pay />
    </Suspense>
  );
}
