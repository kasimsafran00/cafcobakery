"use client";

import { useState } from "react";
import { Screen, TopBar } from "@/components/mobile/parts";
import { useMobile } from "@/components/mobile/store";
import { Avatar, BigButton, Card, Icon, Tap, Toggle, type IconName } from "@/components/mobile/ui";
import { PROFILE } from "@/lib/mobile/data";

export default function Account() {
  const { reset, toast } = useMobile();
  const [alerts, setAlerts] = useState(true);
  const [daily, setDaily] = useState(true);
  const links: { icon: IconName; label: string; href: string }[] = [
    { icon: "file", label: "Business profile", href: "/profile/business" },
    { icon: "users", label: "Staff & roles", href: "/staff" },
    { icon: "truck", label: "Deliveries", href: "/deliveries" },
    { icon: "chart", label: "Reports", href: "/reports" },
  ];
  return (
    <Screen>
      <TopBar title="Account" back="/m" />
      <Card className="flex flex-col items-center gap-2 py-6 text-center">
        <Avatar initials={PROFILE.initials} bg="#FAC02E" size={76} />
        <p className="mt-1 text-[22px] font-bold">{PROFILE.name}</p>
        <p className="text-[13px] font-semibold text-[#4A4E57]">{PROFILE.role} · {PROFILE.business}</p>
        <div className="mt-3 grid w-full grid-cols-3 gap-2">
          {[["Bills", PROFILE.bills], ["Collected", PROFILE.collected], ["Since", PROFILE.since]].map(([l, v]) => (
            <div key={l} className="rounded-[18px] bg-[#F7F5F1] py-3"><p className="text-[18px] font-bold">{v}</p><p className="text-[11.5px] font-semibold text-[#4A4E57]">{l}</p></div>
          ))}
        </div>
      </Card>

      <Card className="space-y-1 p-2">
        {links.map((l) => (
          <Tap key={l.label} href={l.href} className="flex items-center gap-3 rounded-[18px] p-3">
            <span className="grid size-10 place-items-center rounded-full bg-[#F7F5F1]"><Icon name={l.icon} size={17} /></span>
            <span className="flex-1 text-[14.5px] font-semibold">{l.label}</span>
            <Icon name="chev" size={18} className="text-[#666A73]" />
          </Tap>
        ))}
      </Card>

      <Card className="space-y-1 p-2">
        {[["Low stock alerts", alerts, setAlerts, "alert"], ["Daily sales summary", daily, setDaily, "bell"]].map(([l, v, set, ic]) => (
          <div key={l as string} className="flex items-center gap-3 rounded-[18px] p-3">
            <span className="grid size-10 place-items-center rounded-full bg-[#F7F5F1]"><Icon name={ic as IconName} size={17} /></span>
            <span className="flex-1 text-[14.5px] font-semibold">{l as string}</span>
            <Toggle on={v as boolean} onChange={set as (v: boolean) => void} label={l as string} />
          </div>
        ))}
        <Tap href="/dashboard" className="flex items-center gap-3 rounded-[18px] p-3">
          <span className="grid size-10 place-items-center rounded-full bg-[#F7F5F1]"><Icon name="globe" size={17} /></span>
          <span className="flex-1 text-[14.5px] font-semibold">Open desktop dashboard</span>
          <Icon name="chev" size={18} className="text-[#666A73]" />
        </Tap>
        <Tap onClick={() => { reset(); toast("Demo data reset"); }} className="flex w-full items-center gap-3 rounded-[18px] p-3 text-left">
          <span className="grid size-10 place-items-center rounded-full bg-[#F7F5F1]"><Icon name="help" size={17} /></span>
          <span className="flex-1 text-[14.5px] font-semibold">Reset demo data</span>
        </Tap>
      </Card>

      <BigButton kind="white" icon="logout" href="/m/login">Log out</BigButton>
    </Screen>
  );
}
