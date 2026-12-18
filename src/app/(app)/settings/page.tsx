"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/app/icons";
import { Button, Card, CardHeader, Main, Page, PageHeader, Spacer, Toolbar, useToast } from "@/components/app/kit";
import { Field, SecRow, Select, SmallBtn, Toggle } from "@/components/app/settings-ui";
import { cn } from "@/components/ui/cn";

const ALERTS = [
  { id: "low", title: "Low stock alerts", sub: "When an item drops below its limit", on: true },
  { id: "overdue", title: "Overdue dues", sub: "Daily at 9:00 AM", on: true },
  { id: "daily", title: "Daily sales summary", sub: "Every night at 9:30 PM", on: true },
  { id: "delivery", title: "Delivery problems", sub: "Failed or late drops", on: true },
  { id: "leave", title: "Staff leave requests", sub: "When someone asks for leave", on: false },
];

const ROLES = [
  { role: "Owner", people: 1, can: "Everything" },
  { role: "Manager", people: 1, can: "All screens, no bank details" },
  { role: "Counter", people: 2, can: "Bills and payments" },
  { role: "Drivers", people: 3, can: "Their own delivery route" },
  { role: "Accountant", people: 1, can: "Reports and collections" },
];

export default function SettingsPage() {
  const say = useToast();
  const router = useRouter();
  const [prefs, setPrefs] = useState({ lang: "English", start: "5:00 AM", date: "16 Dec 2026", week: "Monday" });
  const [alerts, setAlerts] = useState<Record<string, boolean>>(Object.fromEntries(ALERTS.map((a) => [a.id, a.on])));
  const [channels, setChannels] = useState({ WhatsApp: true, SMS: true, Email: false });
  const [twoStep, setTwoStep] = useState(true);

  return (
    <Page>
      <PageHeader title="Settings" sub="Preferences, security, alerts and team access" search="Search settings..." />
      <Main>
        <Toolbar>
          <Spacer />
          <Button icon="customers" onClick={() => router.push("/profile")}>
            My profile
          </Button>
          <Button icon="check" variant="primary" onClick={() => say("Settings saved")}>
            Save settings
          </Button>
        </Toolbar>

        <div className="grid gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-2 lg:grid-rows-[auto_minmax(0,1fr)]">
          {/* General */}
          <Card className="gap-4">
            <CardHeader title="General" sub="How CAFCO shows dates, days and language" />
            <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
              <Field label="Language">
                <Select value={prefs.lang} onChange={(v) => setPrefs({ ...prefs, lang: v })} options={["English", "Malayalam", "Hindi", "Tamil"]} />
              </Field>
              <Field label="Business day starts">
                <Select value={prefs.start} onChange={(v) => setPrefs({ ...prefs, start: v })} options={["2:00 AM", "3:00 AM", "4:00 AM", "5:00 AM", "6:00 AM"]} icon="clock" />
              </Field>
              <Field label="Date format">
                <Select value={prefs.date} onChange={(v) => setPrefs({ ...prefs, date: v })} options={["16 Dec 2026", "16/12/2026", "2026-12-16"]} />
              </Field>
              <Field label="Week starts on">
                <Select value={prefs.week} onChange={(v) => setPrefs({ ...prefs, week: v })} options={["Monday", "Sunday"]} />
              </Field>
            </div>
          </Card>

          {/* Team access */}
          <Card className="gap-3">
            <CardHeader title="Team access" sub="What each role can see" action={<Link href="/staff" className="text-[12.5px] font-semibold text-[#171a1f] underline">Manage staff</Link>} />
            <ul className="flex flex-col divide-y divide-[#ededed]">
              {ROLES.map((r) => (
                <li key={r.role} className="flex items-center gap-3 py-2">
                  <span className="w-[92px] text-[13px] font-semibold text-[#171a1f]">{r.role}</span>
                  <span className="min-w-0 flex-1 truncate text-[12px] font-medium text-[#6b707a]">{r.can}</span>
                  <span className="rounded-full bg-[#f7f5f1] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#4a4f57]">
                    {r.people} {r.people === 1 ? "person" : "people"}
                  </span>
                </li>
              ))}
            </ul>
          </Card>

          {/* Security */}
            <Card className="gap-3">
                            <CardHeader title="Security" />
              <ul className="flex flex-col gap-3">
                <SecRow icon="lock" title="Password" sub="Changed 2 months ago" action={<SmallBtn onClick={() => router.push("/profile/password")}>Change</SmallBtn>} />
                <SecRow icon="shield" title="Two-step verification" sub="OTP to your phone" action={<Toggle on={twoStep} onChange={setTwoStep} label="Two-step verification" />} />
                <SecRow icon="device" title="Signed-in devices" sub="This laptop, Pixel 8" action={<SmallBtn onClick={() => say("Signed out of other devices")}>Sign out others</SmallBtn>} />
              </ul>
              <p className={cn("flex items-center gap-2 rounded-[10px] px-3 py-2 text-[12px] font-semibold", twoStep ? "bg-[#e7f6ee] text-[#1a8547]" : "bg-[#fff1d6] text-[#9e6105]")}>
                <Icon name={twoStep ? "check" : "warning"} className="size-4" />
                {twoStep ? "Your account is well protected" : "Turn on two-step verification"}
              </p>
              <div className="border-t border-[#ededed] pt-3">
                <p className="text-[13px] font-bold text-[#171a1f]">Recent sign-ins</p>
                <dl className="mt-2 flex flex-col gap-2 text-[12px] font-medium">
                  {[["This laptop · Kozhikode", "Now"], ["Pixel 8 · Kozhikode", "Today, 7:12 AM"], ["Chrome · Feroke", "3 Dec, 6:40 PM"]].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-2">
                      <dt className="truncate text-[#6b707a]">{k}</dt>
                      <dd className="font-semibold whitespace-nowrap text-[#171a1f]">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Card>

            {/* Notifications */}
            <Card className="gap-3">
                            <CardHeader title="Notifications" sub="On phone and WhatsApp" />
              <ul className="flex flex-col gap-2.5">
                {ALERTS.map((a) => (
                  <li key={a.id} className="flex items-center gap-3">
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-semibold text-[#171a1f]">{a.title}</span>
                      <span className="block truncate text-[11.5px] font-medium text-[#6b707a]">{a.sub}</span>
                    </span>
                    <Toggle on={alerts[a.id]} onChange={(v) => setAlerts({ ...alerts, [a.id]: v })} label={a.title} />
                  </li>
                ))}
              </ul>
              <div className="border-t border-[#ededed] pt-3">
                <p className="text-[13px] font-bold text-[#171a1f]">Send alerts by</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(Object.keys(channels) as (keyof typeof channels)[]).map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={channels[c]}
                      onClick={() => setChannels({ ...channels, [c]: !channels[c] })}
                      className={cn(
                        "rounded-full border px-3 py-1 text-[12px] font-semibold",
                        channels[c] ? "border-[#e7b93b] bg-[#fff6dd] text-[#9e6105]" : "border-[#cfcfcf] bg-white text-[#5d6168]",
                      )}
                    >
                      {channels[c] && "✓ "}
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            </Card>
        </div>
      </Main>
    </Page>
  );
}
