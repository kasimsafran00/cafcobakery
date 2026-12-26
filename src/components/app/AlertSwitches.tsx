"use client";

import { ALERTS } from "@/lib/demo/app";
import { usePrefs } from "@/lib/profile/prefs";
import { SwitchRow } from "./kit";

/** "Tell me about" switches, the same on Notifications, Profile and Settings. */
export function AlertSwitches() {
  const { prefs, set } = usePrefs();
  return (
    <div className="mt-3 flex flex-1 flex-col justify-between gap-3">
      {ALERTS.map((a) => (
        <SwitchRow key={a.id} title={a.title} sub={a.sub} on={!!prefs.alerts[a.id]} onChange={(v) => set({ alerts: { ...prefs.alerts, [a.id]: v } })} />
      ))}
    </div>
  );
}
