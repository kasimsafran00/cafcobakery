"use client";

import { useState } from "react";
import { ActionPage, Card, Label, Line, useBackHome } from "@/components/mobile/forms";
import { useMobile } from "@/components/mobile/store";
import { Avatar, Row, Segment } from "@/components/mobile/ui";
import { cn } from "@/components/ui/cn";
import { dueOf, inr, isOverdue } from "@/lib/mobile/data";

export default function RecordPayment() {
  const { customers, recordPayment, toast } = useMobile();
  const home = useBackHome();
  const owing = customers.filter((c) => c.bills.length);
  const [cid, setCid] = useState(owing[0]?.id ?? "");
  const c = owing.find((x) => x.id === cid);
  const overdue = c ? c.bills.filter(isOverdue).reduce((s, b) => s + b.amount, 0) : 0;
  const due = c ? dueOf(c) : 0;
  const [amount, setAmount] = useState(overdue || due);
  const [method, setMethod] = useState<"Cash" | "UPI" | "Bank">("UPI");
  const pick = (id: string) => {
    const x = owing.find((o) => o.id === id)!;
    setCid(id);
    setAmount(x.bills.filter(isOverdue).reduce((s, b) => s + b.amount, 0) || dueOf(x));
  };
  const opts: [string, number][] = c ? [...(overdue && overdue !== due ? [[`Overdue ${inr(overdue)}`, overdue] as [string, number]] : []), [`Full ${inr(due)}`, due], ["₹5,000", Math.min(5000, due)]] : [];
  return (
    <ActionPage title="Record payment" cta={`Save payment · ${inr(amount)}`} disabled={!c || !amount}
      onSubmit={() => { if (!c) return; recordPayment(c.id, amount, c.bills.filter(isOverdue).map((b) => b.no), method); toast(`${inr(amount)} received from ${c.name.split(" ")[0]}`); home(); }}>
      <Card className="space-y-2">
        <Label>Who paid?</Label>
        {owing.map((x) => (
          <Row key={x.id} onClick={() => pick(x.id)} highlight={x.id === cid} lead={<Avatar initials={x.initials} bg={x.bg} />} title={x.name}
            sub={x.promised ? `Promised ${inr(x.promised)}` : `${x.bills.length} bill${x.bills.length > 1 ? "s" : ""} · oldest ${Math.max(...x.bills.map((b) => b.daysOld))} days`} right={inr(dueOf(x))} />
        ))}
        {!owing.length && <p className="py-4 text-center text-[14px] font-semibold text-[#4A4E57]">Everyone is paid up.</p>}
      </Card>
      {c && (
        <Card className="space-y-3">
          <div className="rounded-[22px] bg-[#F7F5F1] py-4 text-center">
            <p className="text-[12.5px] font-semibold text-[#4A4E57]">Amount received</p>
            <label className="mt-1 flex items-center justify-center text-[38px] font-bold tracking-[-0.03em]">
              ₹<input inputMode="numeric" aria-label="Amount" value={amount ? amount.toLocaleString("en-IN") : ""} placeholder="0"
                onChange={(e) => setAmount(Math.min(due, Number(e.target.value.replace(/\D/g, "")) || 0))}
                style={{ width: `${Math.max(1, (amount ? amount.toLocaleString("en-IN") : "0").length) + 0.5}ch` }} className="bg-transparent outline-none" />
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            {opts.map(([l, v]) => (
              <button key={l} type="button" onClick={() => setAmount(v)} className={cn("m-press rounded-full px-3.5 py-2.5 text-[13px] font-semibold", amount === v ? "bg-[#22252A] text-white" : "border border-[#ECE8E0] bg-white")}>{l}</button>
            ))}
          </div>
          <Label>Paid by</Label>
          <Segment items={["Cash", "UPI", "Bank"] as const} value={method} onChange={setMethod} />
          <Line a="Still due after this" b={inr(due - amount)} />
        </Card>
      )}
    </ActionPage>
  );
}
