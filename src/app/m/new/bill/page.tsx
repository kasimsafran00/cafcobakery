"use client";

import { useState } from "react";
import { ActionPage, Card, ItemRow, Label, Line, useBackHome } from "@/components/mobile/forms";
import { useMobile } from "@/components/mobile/store";
import { Avatar, Progress, Segment } from "@/components/mobile/ui";
import { cn } from "@/components/ui/cn";
import { QUICK_ITEMS, dueOf, inr, type Tone } from "@/lib/mobile/data";
import type { IconName } from "@/components/mobile/ui";

const LOOK: [IconName, Tone][] = [["wheat", "amber"], ["bag", "blue"], ["cookie", "rust"], ["cake", "violet"]];

export default function NewBill() {
  const { customers, addBill, recordPayment, toast } = useMobile();
  const home = useBackHome();
  const [cid, setCid] = useState(customers[0]?.id ?? "sunrise");
  const [qty, setQty] = useState([10, 6, 0, 0]);
  const [pay, setPay] = useState<"Credit" | "Cash" | "UPI">("Credit");
  const c = customers.find((x) => x.id === cid) ?? customers[0];
  const total = qty.reduce((s, q, i) => s + q * QUICK_ITEMS[i].price, 0);
  const due = dueOf(c);
  return (
    <ActionPage title="New bill" cta={`Save bill · ${inr(total)}`} disabled={!total}
      onSubmit={() => { const no = addBill(c.id, total);
        if (pay !== "Credit") recordPayment(c.id, total, [no], pay); toast(`Bill ${no} saved · ${inr(total)}`); home(); }}>
      <Card className="space-y-3">
        <Label>Customer</Label>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
          {customers.map((x) => (
            <button key={x.id} type="button" onClick={() => setCid(x.id)}
              className={cn("m-press flex shrink-0 items-center gap-2 rounded-full py-1.5 pr-3.5 pl-1.5 text-[13px] font-semibold", x.id === cid ? "bg-[#22252A] text-white" : "border border-[#ECE8E0] bg-white")}>
              <Avatar initials={x.initials} bg={x.bg} size={28} />{x.name}
            </button>
          ))}
        </div>
        <div className="space-y-1.5">
          <p className="flex justify-between text-[12.5px] font-semibold text-[#4A4E57]"><span>Credit used</span><span className="text-[#171A1F]">{inr(due)} of {inr(c.creditLimit)}</span></p>
          <Progress key={cid} value={due / c.creditLimit} color={due / c.creditLimit > 0.7 ? "#E5483D" : "#FAC02E"} />
        </div>
      </Card>
      <Card className="space-y-2">
        <div className="flex justify-between"><Label>Items</Label><span className="text-[12.5px] font-semibold text-[#4A4E57]">{qty.filter(Boolean).length} of {QUICK_ITEMS.length} added</span></div>
        {QUICK_ITEMS.map((it, i) => (
          <ItemRow key={it.name} icon={LOOK[i][0]} tone={LOOK[i][1]} title={it.name} sub={`${inr(it.price)} each`} value={qty[i]} onChange={(v) => setQty((q) => q.map((x, j) => (j === i ? v : x)))} />
        ))}
      </Card>
      <Card className="space-y-2.5">
        <Line a="Subtotal" b={inr(total)} />
        <Line a="Discount" b="₹0" />
        <Line a="Total" b={inr(total)} big />
        <Label>Payment</Label>
        <Segment items={["Credit", "Cash", "UPI"] as const} value={pay} onChange={setPay} />
      </Card>
    </ActionPage>
  );
}
