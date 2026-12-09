"use client";

import { notFound, useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import { Screen, TopBar } from "@/components/mobile/parts";
import { useMobile } from "@/components/mobile/store";
import { Avatar, BigButton, Card, Chip, Circle, Icon, Progress, Segment, Sheet } from "@/components/mobile/ui";
import { cn } from "@/components/ui/cn";
import { dueOf, inr, isOverdue } from "@/lib/mobile/data";

const METHODS = ["Cash", "UPI", "Bank"] as const;

export default function CustomerDues({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { customers, recordPayment, toast } = useMobile();
  const c = customers.find((x) => x.id === id);
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(0);
  const [method, setMethod] = useState<(typeof METHODS)[number]>("UPI");
  const [sel, setSel] = useState<string[]>([]);
  const due = c ? dueOf(c) : 0;

  useEffect(() => {
    if (open && c) {
      const od = c.bills.filter(isOverdue);
      const pick = od.length ? od : c.bills.slice(0, 1);
      setSel(pick.map((b) => b.no));
      setAmount(pick.reduce((s, b) => s + b.amount, 0));
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!c) notFound();
  const toggle = (no: string, amt: number) => {
    const on = sel.includes(no);
    setSel(on ? sel.filter((x) => x !== no) : [...sel, no]);
    setAmount((a) => Math.max(0, a + (on ? -amt : amt)));
  };
  const first = c.name.split(" ")[0];

  return (
    <Screen>
      <TopBar title={c.name} sub={`${c.kind} · ${c.area}`} back="/m/dues"
        actions={<>
          <Circle icon="phone" label={`Call ${c.name}`} href={`tel:${c.phone}`} size={46} />
          <Circle icon="msg" label={`WhatsApp ${c.name}`} href={`https://wa.me/${c.phone.replace("+", "")}?text=${encodeURIComponent(`Hi ${first}, a friendly reminder from CAFCO: ${inr(due)} is due on your account. Thank you!`)}`} size={46} />
        </>} />

      <Card className="space-y-4">
        <div className="flex items-center gap-3">
          <Avatar initials={c.initials} bg={c.bg} size={56} />
          <div className="flex-1">
            <p className="text-[13px] font-semibold text-[#4A4E57]">Total due</p>
            <p className="text-[34px] leading-none font-bold tracking-[-0.03em]">{inr(due)}</p>
          </div>
          {due === 0 ? <Chip tone="green">ALL PAID</Chip> : c.bills.some(isOverdue) ? <Chip>OVERDUE</Chip> : <Chip tone="amber">DUE SOON</Chip>}
        </div>
        <div className="space-y-1.5">
          <p className="flex justify-between text-[12.5px] font-semibold text-[#4A4E57]"><span>Credit used</span><span className="text-[#171A1F]">{inr(due)} of {inr(c.creditLimit)}</span></p>
          <Progress value={due / c.creditLimit} color={due / c.creditLimit > 0.7 ? "#E5483D" : "#FAC02E"} />
        </div>
        <p className="flex items-center gap-2 rounded-[18px] bg-[#F7F5F1] px-3 py-2.5 text-[12.5px] font-semibold text-[#4A4E57]">
          <Icon name="coins" size={15} className="text-[#171A1F]" />Last paid {c.lastPaid}
        </p>
      </Card>

      <h2 className="pt-1 text-[17px] font-bold">Open bills</h2>
      <div className="space-y-2.5">
        {c.bills.map((b) => (
          <Card key={b.no} className="flex items-center gap-3 p-3.5">
            <span className="grid size-11 place-items-center rounded-[14px] bg-[#F7F5F1]"><Icon name="file" size={19} /></span>
            <span className="flex-1">
              <span className="block text-[14.5px] font-semibold">{b.no}</span>
              <span className="block text-[12px] font-semibold text-[#4A4E57]">Billed {b.date} · {b.daysOld} days ago</span>
            </span>
            <span className="flex flex-col items-end gap-1">
              <span className="text-[15px] font-semibold">{inr(b.amount)}</span>
              {isOverdue(b) ? <Chip>OVERDUE</Chip> : <Chip tone="amber">DUE IN {b.dueInDays} DAYS</Chip>}
            </span>
          </Card>
        ))}
        {!c.bills.length && <Card><p className="py-4 text-center text-[14px] font-semibold text-[#4A4E57]">No open bills. {first} is all paid up.</p></Card>}
      </div>

      {due > 0 && <BigButton kind="yellow" icon="coins" onClick={() => setOpen(true)}>Record payment</BigButton>}

      <Sheet open={open} onClose={() => setOpen(false)} title="Record payment" sub={`${c.name} · ${inr(due)} due`}>
        <div className="rounded-[22px] bg-[#F7F5F1] p-4 text-center">
          <p className="text-[12.5px] font-semibold text-[#4A4E57]">Amount received</p>
          <label className="mt-1 flex items-center justify-center text-[38px] font-bold tracking-[-0.03em]">
            ₹<input inputMode="numeric" aria-label="Amount" value={amount ? amount.toLocaleString("en-IN") : ""} placeholder="0"
              onChange={(e) => setAmount(Math.min(due, Number(e.target.value.replace(/\D/g, "")) || 0))}
              style={{ width: `${Math.max(1, (amount ? amount.toLocaleString("en-IN") : "0").length) + 0.5}ch` }}
              className="bg-transparent text-left outline-none" />
          </label>
          <div className="mt-2 flex justify-center gap-2">
            {[["Full", due], ["Half", Math.round(due / 2)], ["₹5,000", Math.min(5000, due)]].map(([l, v]) => (
              <button key={l} type="button" onClick={() => setAmount(v as number)} className={cn("m-press rounded-full px-3.5 py-2 text-[12.5px] font-semibold", amount === v ? "bg-[#22252A] text-white" : "border border-[#ECE8E0] bg-white")}>{l}</button>
            ))}
          </div>
        </div>
        <Segment items={METHODS} value={method} onChange={setMethod} />
        <div className="space-y-2">
          <p className="text-[13px] font-semibold">Apply to bills</p>
          {c.bills.map((b) => {
            const on = sel.includes(b.no);
            return (
              <button key={b.no} type="button" role="checkbox" aria-checked={on} onClick={() => toggle(b.no, b.amount)}
                className={cn("m-press flex w-full items-center gap-3 rounded-[18px] p-3 text-left", on ? "border border-[#F4DC9A] bg-[#FFF6DC]" : "bg-[#F7F5F1]")}>
                <span className={cn("grid size-6 place-items-center rounded-full", on ? "bg-[#22252A] text-[#FAC02E]" : "border border-[#CFC8B8] bg-white text-transparent")}><Icon name="check" size={13} stroke={3} /></span>
                <span className="flex-1 text-[14px] font-semibold">{b.no}<span className="block text-[11.5px] text-[#4A4E57]">{b.date} · {isOverdue(b) ? "overdue" : `due in ${b.dueInDays} days`}</span></span>
                <span className="text-[14px] font-semibold">{inr(b.amount)}</span>
              </button>
            );
          })}
        </div>
        <BigButton kind="dark" icon="check" disabled={!amount}
          onClick={() => {
            recordPayment(c.id, amount, sel, method);
            setOpen(false);
            toast(`${inr(amount)} received from ${first}`);
            router.push("/m/dues");
          }}>
          Save payment · {inr(amount)}
        </BigButton>
      </Sheet>
    </Screen>
  );
}
