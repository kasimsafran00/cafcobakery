"use client";

import { useState } from "react";
import { ActionPage, Card, Choices, ItemRow, Label, Line, useBackHome } from "@/components/mobile/forms";
import { useMobile } from "@/components/mobile/store";
import { Avatar, Row } from "@/components/mobile/ui";
import { inr } from "@/lib/mobile/data";

const SUPPLIERS = [
  { id: "mf", initials: "MF", bg: "#FDEDE3", name: "Malabar Flour Mills", sub: "Usually delivers next morning", items: [["Maida 50 kg", 1850, 4], ["Sugar 50 kg", 2100, 2], ["Butter 10 kg", 4600, 3]] },
  { id: "kd", initials: "KD", bg: "#E3F4EA", name: "Kerala Dairy Co.", sub: "Delivers daily at 5 AM", items: [["Milk 20 L can", 980, 6], ["Cream 5 L", 1250, 2], ["Eggs (tray of 30)", 210, 10]] },
] as const;

export default function PurchaseOrder() {
  const { toast } = useMobile();
  const home = useBackHome();
  const [sid, setSid] = useState<(typeof SUPPLIERS)[number]["id"]>("mf");
  const sup = SUPPLIERS.find((s) => s.id === sid)!;
  const [qty, setQty] = useState<Record<string, number[]>>({ mf: SUPPLIERS[0].items.map((i) => i[2]), kd: SUPPLIERS[1].items.map((i) => i[2]) });
  const [when, setWhen] = useState<"Tomorrow" | "In 2 days" | "Next week">("Tomorrow");
  const q = qty[sid];
  const total = sup.items.reduce((a, it, i) => a + it[1] * q[i], 0);
  return (
    <ActionPage title="Purchase order" cta={`Send order · ${inr(total)}`} ctaIcon="send" disabled={!total}
      onSubmit={() => { toast(`Order sent to ${sup.name}`); home(); }}>
      <Card className="space-y-2">
        <Label>Supplier</Label>
        {SUPPLIERS.map((s) => (
          <Row key={s.id} onClick={() => setSid(s.id)} highlight={s.id === sid} lead={<Avatar initials={s.initials} bg={s.bg} />} title={s.name} sub={s.sub} />
        ))}
      </Card>
      <Card className="space-y-2">
        <Label>Items</Label>
        {sup.items.map((it, i) => (
          <ItemRow key={it[0]} icon="bag" tone="grey" title={it[0]} sub={`${inr(it[1])} each`} value={q[i]}
            onChange={(v) => setQty((all) => ({ ...all, [sid]: all[sid].map((x, j) => (j === i ? v : x)) }))} />
        ))}
      </Card>
      <Card className="space-y-2.5">
        <Label>Deliver on</Label>
        <Choices items={["Tomorrow", "In 2 days", "Next week"] as const} value={when} onChange={setWhen} />
        <Line a="Pay" b="On delivery" />
        <Line a="Total" b={inr(total)} big />
      </Card>
    </ActionPage>
  );
}
