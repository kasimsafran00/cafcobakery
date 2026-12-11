"use client";

import { useState } from "react";
import { ActionPage, Card, Choices, ItemRow, Label, Line, useBackHome } from "@/components/mobile/forms";
import { useMobile } from "@/components/mobile/store";
import { IconSq } from "@/components/mobile/ui";
import { STOCK, inr } from "@/lib/mobile/data";

const ITEMS = STOCK.filter((s) => s.tag === "Low stock");

export default function AddStock() {
  const { toast } = useMobile();
  const home = useBackHome();
  const [batch, setBatch] = useState<"Morning" | "Afternoon" | "Night">("Morning");
  const [qty, setQty] = useState(ITEMS.map((s) => (s.name === "Rusk 200g" ? 0 : s.need - s.left)));
  const added = qty.reduce((a, b) => a + b, 0);
  const fixed = ITEMS.filter((s, i) => s.left + qty[i] >= s.need).length;
  const value = ITEMS.reduce((a, s, i) => a + qty[i] * s.unitPrice, 0);
  const today = new Date().toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  return (
    <ActionPage title="Add stock" cta={`Add ${added} to stock`} disabled={!added}
      onSubmit={() => { toast(`${added} packs added · ${batch.toLowerCase()} batch`); home(); }}>
      <Card className="space-y-3">
        <div className="flex items-center gap-3">
          <IconSq icon="cal" tone="amber" />
          <div><p className="text-[14.5px] font-semibold">Today&apos;s baking</p><p className="text-[11.5px] font-semibold text-[#4A4E57]">{today} · {batch} batch</p></div>
        </div>
        <Choices items={["Morning", "Afternoon", "Night"] as const} value={batch} onChange={setBatch} />
      </Card>
      <Card className="space-y-2">
        <Label>How many did you bake?</Label>
        {ITEMS.map((s, i) => (
          <ItemRow key={s.name} icon={s.icon} tone={s.tone} title={s.name} sub={qty[i] ? `${s.left} in stock → ${s.left + qty[i]}` : `${s.left} in stock · need ${s.need}`}
            value={qty[i]} onChange={(v) => setQty((q) => q.map((x, j) => (j === i ? v : x)))} />
        ))}
      </Card>
      <Card className="space-y-2.5">
        <Line a="Items added" b={`${added} packs`} />
        <Line a="Low stock fixed" b={`${fixed} of ${ITEMS.length}`} />
        <Line a="Stock value" b={inr(value)} big />
      </Card>
    </ActionPage>
  );
}
