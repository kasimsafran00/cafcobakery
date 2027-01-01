"use client";

import { useState } from "react";
import { AlertSwitches } from "@/components/app/AlertSwitches";
import { ReminderDialog } from "@/components/app/dialogs";
import { Icon } from "@/components/app/icons";
import { Btn, Card, CardHead, Foot, Person, Screen, Split, Tabs, TextLink, Thumb, Who, muted } from "@/components/app/kit";
import { usePrefs } from "@/lib/profile/prefs";
import { NOTES } from "@/lib/demo/app";
import { useOrders } from "@/lib/demo/orders";

const TABS = ["All", "New", "Money", "Stock"] as const;

/** Notifications (Figma 1564:7371). */
export default function Notifications() {
  const { prefs, set } = usePrefs();
  const { waiting } = useOrders();
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  const [remind, setRemind] = useState<string | null>(null);
  const fresh = NOTES.filter((n) => n.isNew && !prefs.read.includes(n.id));
  const isNew = (id: string) => fresh.some((n) => n.id === id);
  const read = (ids: string[]) => set({ read: [...new Set([...prefs.read, ...ids])] });
  const shown = NOTES.filter((n) => tab === "All" || (tab === "New" ? isNew(n.id) : n.kind === tab));
  const help = Math.min(3, fresh.filter((n) => n.id !== "beach").length);

  return (
    <Screen title="Notifications" sub={fresh.length ? `${fresh.length} new, ${help} need your help` : "Nothing new right now"} back="/dashboard">
      <Split>
        <Card className="lg:min-h-0">
          <CardHead title="All notifications" right={<Tabs label="Notifications" items={TABS} value={tab} onChange={setTab} />} />
          <ul className="ui-scroll mt-2 flex flex-1 flex-col divide-y divide-[#ece9e2]">
            {shown.map((n) => (
              <li key={n.id} className="flex py-2 sm:max-h-[100px] sm:py-0 min-h-[74px] items-center sm:flex-1 gap-4 px-1">
                <Who
                  className="flex-1"
                  pic={n.product ? <Thumb id={n.product} size={46} /> : n.person ? <Person id={n.person} name={n.title} size={46} /> : <span className="grid size-[46px] shrink-0 place-items-center rounded-full bg-[#ffefc0]"><Icon name={n.icon ?? "bell"} className="size-5" /></span>}
                  title={n.title}
                  sub={n.text}
                />
                {n.remind ? <TextLink onClick={() => setRemind(n.remind!)}>{n.action}</TextLink> : <TextLink href={n.href} onClick={() => read([n.id])}>{n.id === "orders" && !waiting.length ? "See orders" : n.action}</TextLink>}
                <span className={`hidden w-[84px] text-right text-[14px] sm:block ${muted}`}>{n.when}</span>
                <i className={isNew(n.id) ? "size-2 shrink-0 rounded-full bg-[#fac02e]" : "size-2 shrink-0"} role={isNew(n.id) ? "img" : undefined} aria-label={isNew(n.id) ? "New" : undefined} />
              </li>
            ))}
            {!shown.length && <li className="m-auto py-10 text-[16px] text-[#62656b]">Nothing new. You have seen everything.</li>}
          </ul>
        </Card>
        <div className="flex min-w-0 flex-col gap-4 lg:min-h-0">
          <Card tone="dark" className="shrink-0 lg:h-[250px]">
            <h2 className="text-[17px] font-bold">Need your help</h2>
            <p className="text-[50px] leading-[58px] font-black tracking-[-0.03em] text-[#fac02e]">{help}</p>
            <p className={`text-[15px] leading-6 ${muted}`}>{help ? "Stock, a late payment and orders to approve" : "All done for now"}</p>
            <Foot><Btn tone="yellow" disabled={!fresh.length} onClick={() => read(NOTES.map((n) => n.id))}>Mark all as read</Btn></Foot>
          </Card>
          <Card className="ui-scroll flex-1">
            <CardHead title="Tell me about" />
            <AlertSwitches />
          </Card>
        </div>
      </Split>
      <ReminderDialog shop={remind} onClose={() => setRemind(null)} onSent={() => read(["sunrise"])} />
    </Screen>
  );
}
