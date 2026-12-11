"use client";

import { useState } from "react";
import { ActionPage, Card, Choices, Label, Line, useBackHome } from "@/components/mobile/forms";
import { useMobile } from "@/components/mobile/store";
import { Avatar, Chip, IconSq } from "@/components/mobile/ui";
import { cn } from "@/components/ui/cn";
import { inr } from "@/lib/mobile/data";

const ROUTES = [
  { id: "r1", name: "Route 1 · City", driver: "Arjun R.", initials: "AR", bg: "#FFE2B8", stops: 22, value: 62400 },
  { id: "r2", name: "Route 2 · Beach Road", driver: "Rahul V.", initials: "RV", bg: "#E3E9FF", stops: 18, value: 48900 },
  { id: "r3", name: "Route 3 · Feroke", driver: "Sajid J.", initials: "SJ", bg: "#E3F4EA", stops: 16, value: 39200 },
];
const LOOSE = { orders: 8, value: 21300 };

export default function PlanDelivery() {
  const { toast } = useMobile();
  const home = useBackHome();
  const [day, setDay] = useState<"Tomorrow" | "Today">("Tomorrow");
  const [extra, setExtra] = useState<string | null>(null);
  const [leave, setLeave] = useState<"5:00 AM" | "5:30 AM" | "6:00 AM">("5:30 AM");
  const stops = ROUTES.reduce((a, r) => a + r.stops, 0) + (extra ? LOOSE.orders : 0);
  const value = ROUTES.reduce((a, r) => a + r.value, 0) + (extra ? LOOSE.value : 0);
  return (
    <ActionPage title="Plan delivery" cta="Send to drivers" ctaIcon="send"
      onSubmit={() => { toast(`Routes sent to ${ROUTES.length} drivers`); home(); }}>
      <Card className="space-y-3">
        <div className="flex items-center gap-3">
          <IconSq icon="truck" tone="amber" />
          <div><p className="text-[14.5px] font-semibold">{day === "Tomorrow" ? "Tomorrow's" : "Today's"} deliveries</p><p className="text-[11.5px] font-semibold text-[#4A4E57]">64 orders · 3 drivers free</p></div>
        </div>
        <Choices items={["Tomorrow", "Today"] as const} value={day} onChange={setDay} />
        {!extra && (
          <div className="flex items-center gap-3 rounded-[20px] border border-[#F4DC9A] bg-[#FFF6DC] p-3">
            <IconSq icon="alert" tone="rust" size={38} />
            <span className="flex-1"><span className="block text-[14px] font-semibold">{LOOSE.orders} orders not on a route</span><span className="block text-[11.5px] font-semibold text-[#4A4E57]">Tap a route below to add them</span></span>
          </div>
        )}
      </Card>
      <Card className="space-y-2">
        <Label>Routes</Label>
        {ROUTES.map((r) => {
          const on = extra === r.id;
          return (
            <button key={r.id} type="button" onClick={() => setExtra(on ? null : r.id)}
              className={cn("m-press flex w-full items-center gap-3 rounded-[20px] p-3 text-left", on ? "border border-[#F4DC9A] bg-[#FFF6DC]" : "border border-transparent bg-[#F7F5F1]")}>
              <Avatar initials={r.initials} bg={r.bg} />
              <span className="min-w-0 flex-1">
                <span className="block text-[14.5px] font-semibold">{r.name}</span>
                <span className="block text-[11.5px] font-semibold text-[#4A4E57]">{r.driver} · {r.stops + (on ? LOOSE.orders : 0)} stops · {inr(r.value + (on ? LOOSE.value : 0))}</span>
              </span>
              {on && <Chip tone="amber">+{LOOSE.orders}</Chip>}
            </button>
          );
        })}
      </Card>
      <Card className="space-y-2.5">
        <Label>Leaves bakery</Label>
        <Choices items={["5:00 AM", "5:30 AM", "6:00 AM"] as const} value={leave} onChange={setLeave} />
        <Line a="Stops" b={`${stops} of 64`} />
        <Line a="Load value" b={inr(value)} big />
      </Card>
    </ActionPage>
  );
}
