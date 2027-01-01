"use client";

import { AlertSwitches } from "@/components/app/AlertSwitches";
import { Btn, Card, CardHead, Field, Foot, More, Screen, Select, Split, SwitchRow, Who, muted } from "@/components/app/kit";
import { usePrefs } from "@/lib/profile/prefs";

const TEAM = [
  ["Manager", "Everything", "1 person"],
  ["Billing", "Bills and payments", "2 people"],
  ["Stock", "Items and orders", "3 people"],
  ["Drivers", "Their own stops", "3 people"],
];

/** Settings: how the app works. Personal details are on Profile. Every change is saved right away. */
export default function Settings() {
  const { prefs, set } = usePrefs();
  return (
    <Screen title="Settings" sub="How the app works for you and your team" search="Search" back="/profile">
      <Split>
        <div className="flex min-w-0 flex-col gap-4 lg:min-h-0">
          <Card className="shrink-0 gap-4">
            <CardHead title="Language and dates" sub="Changes are saved right away" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Language"><Select value={prefs.language} onChange={(v) => set({ language: v })} options={["English", "Malayalam", "Hindi", "Tamil"]} /></Field>
              <Field label="Your day starts at"><Select value={prefs.dayStart} onChange={(v) => set({ dayStart: v })} options={["4:00 AM", "5:00 AM", "6:00 AM", "7:00 AM"]} /></Field>
              <Field label="Show dates like"><Select value={prefs.dates} onChange={(v) => set({ dates: v })} options={["24 Dec 2026", "24/12/2026", "2026-12-24"]} /></Field>
              <Field label="Week starts on"><Select value={prefs.week} onChange={(v) => set({ week: v })} options={["Monday", "Sunday"]} /></Field>
            </div>
          </Card>
          <Card className="ui-scroll flex-1">
            <CardHead title="Who can use what" right={<More href="/staff">See staff</More>} />
            <ul className="mt-2 flex flex-1 flex-col divide-y divide-[#ece9e2]">
              {TEAM.map(([r, can, n]) => <li key={r} className="flex py-2 sm:max-h-[100px] sm:py-0 min-h-[60px] flex-1 items-center"><Who className="w-full" title={r} sub={can} right={<span className={`text-[15px] ${muted}`}>{n}</span>} /></li>)}
            </ul>
          </Card>
        </div>
        <div className="flex min-w-0 flex-col gap-4 lg:min-h-0">
          <Card tone="dark" className="shrink-0 gap-4 lg:h-[270px]">
            <CardHead title="Keep it safe" sub="Password changed 2 months ago" />
            <div className="rounded-[16px] bg-[#2a2c31] p-4"><SwitchRow title="Ask for a phone code" sub="Each time someone signs in" on={prefs.codeOnPhone} onChange={(v) => set({ codeOnPhone: v })} /></div>
            <Foot><Btn tone="yellow" href="/profile/password">Change password</Btn></Foot>
          </Card>
          <Card className="ui-scroll flex-1">
            <CardHead title="Tell me about" />
            <AlertSwitches />
          </Card>
        </div>
      </Split>
    </Screen>
  );
}
