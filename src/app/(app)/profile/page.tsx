"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Icon, type IconName } from "@/components/app/icons";
import { Button, Card, CardHeader, Chip, Main, Page, PageHeader, Spacer, Tabs, TextLink, Toolbar, useToast } from "@/components/app/kit";
import { cn } from "@/components/ui/cn";
import { initials } from "@/components/onboarding/BakeryScene";
import { useOnboarding } from "@/lib/onboarding/store";
import { clearProfilePhoto, saveProfilePhoto, useProfilePhoto } from "@/lib/profile/photo";

type Tab = "profile" | "business" | "security" | "notifications" | "team";

const ALERTS = [
  { id: "low", title: "Low stock alerts", sub: "When an item drops below its limit", on: true },
  { id: "overdue", title: "Overdue dues", sub: "Daily at 9:00 AM", on: true },
  { id: "daily", title: "Daily sales summary", sub: "Every night at 9:30 PM", on: true },
  { id: "delivery", title: "Delivery problems", sub: "Failed or late drops", on: true },
  { id: "leave", title: "Staff leave requests", sub: "When someone asks for leave", on: false },
];

export default function ProfilePage() {
  const say = useToast();
  const router = useRouter();
  const { state, reset } = useOnboarding();
  const name = state.account?.name ?? "Ameen M.";
  const bakery = state.business?.name ?? "CAFCO Bakery";
  const city = state.business?.city ?? "Kozhikode";
  const [tab, setTab] = useState<Tab>("profile");
  const [form, setForm] = useState({ name, role: "Manager", phone: "+91 98470 12345", email: "ameen@cafcobakery.in", lang: "English", start: "3:00 AM" });
  const [alerts, setAlerts] = useState<Record<string, boolean>>(Object.fromEntries(ALERTS.map((a) => [a.id, a.on])));
  const [channels, setChannels] = useState({ WhatsApp: true, SMS: true, Email: false });
  const [twoStep, setTwoStep] = useState(true);
  const photo = useProfilePhoto();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const pickPhoto = async (f: File | undefined) => {
    if (!f) return;
    setBusy(true);
    try {
      await saveProfilePhoto(f);
      say("Profile photo updated");
    } catch (e) {
      say(e instanceof Error ? e.message : "Couldn't save that photo");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <Page>
      <PageHeader title="Profile & settings" sub="Your photo, account and business settings" search="Search settings..." />
      <Main>
        <Toolbar>
          <Tabs
            label="Settings"
            value={tab}
            onChange={(t) => {
              setTab(t);
              const el = document.getElementById(`settings-${t}`);
              el?.scrollIntoView({ behavior: "smooth", block: "nearest" });
            }}
            items={[
              { id: "profile", label: "Profile" },
              { id: "business", label: "Business" },
              { id: "security", label: "Security" },
              { id: "notifications", label: "Notifications" },
              { id: "team", label: "Team access", count: 8 },
            ]}
          />
          <Spacer />
          <Button
            icon="logout"
            onClick={() => {
              reset();
              router.push("/");
            }}
          >
            Log out
          </Button>
          <Button icon="check" variant="primary" onClick={() => say("Changes saved")}>
            Save changes
          </Button>
        </Toolbar>

        <div className="grid gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-[358fr_746fr] lg:grid-rows-[322px_minmax(0,1fr)]">
          {/* Person */}
          <Card className="items-center justify-center gap-2 text-center" >
            <div className="relative">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                aria-label={photo ? "Change profile photo" : "Add profile photo"}
                className="group relative grid size-[88px] place-items-center overflow-hidden rounded-full bg-[#fac02e] text-[30px] font-bold text-[#171a1f]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {photo ? <img src={photo} alt="Your profile photo" className="size-full object-cover" /> : initials(name)}
                <span className={cn("absolute inset-0 grid place-items-center bg-black/45 text-[11px] font-semibold text-white transition-opacity", busy ? "opacity-100" : "opacity-0 group-hover:opacity-100")}>
                  {busy ? "Saving…" : photo ? "Change" : "Add photo"}
                </span>
              </button>
              <button type="button" aria-hidden tabIndex={-1} onClick={() => fileRef.current?.click()} className="absolute right-0 bottom-0 grid size-7 place-items-center rounded-full border-2 border-[#fffcf2] bg-[#22252a] text-white">
                <Icon name="camera" className="size-3.5" />
              </button>
              <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => pickPhoto(e.target.files?.[0])} />
            </div>
            <p className="mt-1 text-[22px] font-bold text-[#171a1f]">{form.name}</p>
            <p className="text-[13px] font-medium text-[#6b707a]">
              {form.role} · {bakery}
            </p>
            {photo && (
              <button type="button" onClick={() => { clearProfilePhoto(); say("Photo removed"); }} className="text-[12px] font-semibold text-[#b42318] hover:underline">
                Remove photo
              </button>
            )}
            <div className="flex gap-2">
              <Chip tone="green">● ONLINE</Chip>
              <Chip tone="amber">FULL ACCESS</Chip>
            </div>
            <div className="mt-2 grid w-full grid-cols-3 gap-2">
              {[["Bills made", "1,248"], ["Collected", "₹18.2L"], ["Since", "Mar 2024"]].map(([k, v]) => (
                <div key={k} className="rounded-[10px] border border-[#ededed] bg-white px-2.5 py-2 text-left">
                  <p className="text-[11px] font-medium text-[#6b707a]">{k}</p>
                  <p className="text-[15px] font-bold text-[#04103b]">{v}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* Personal details */}
          <Card className="gap-4" >
            <div id="settings-profile" />
            <CardHeader title="Personal details" sub="Used to sign in and for alerts" />
            <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
              <Field label="Full name">
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={INPUT} />
              </Field>
              <Field label="Role">
                <Select value={form.role} onChange={(v) => setForm({ ...form, role: v })} options={["Manager", "Owner", "Accountant"]} />
              </Field>
              <Field label="Phone">
                <div className={cn(INPUT, "flex items-center gap-2")}>
                  <Icon name="phone" className="size-4 shrink-0" />
                  <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="min-w-0 flex-1 bg-transparent outline-none" />
                  <Chip tone="green">VERIFIED</Chip>
                </div>
              </Field>
              <Field label="Email">
                <div className={cn(INPUT, "flex items-center gap-2")}>
                  <Icon name="mail" className="size-4 shrink-0" />
                  <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="min-w-0 flex-1 bg-transparent outline-none" />
                </div>
              </Field>
              <Field label="Language">
                <Select value={form.lang} onChange={(v) => setForm({ ...form, lang: v })} options={["English", "Malayalam", "Hindi", "Tamil"]} />
              </Field>
              <Field label="Business day starts">
                <Select value={form.start} onChange={(v) => setForm({ ...form, start: v })} options={["2:00 AM", "3:00 AM", "4:00 AM", "5:00 AM", "6:00 AM"]} icon="clock" />
              </Field>
            </div>
          </Card>

          {/* Business */}
          <Card className="gap-3">
            <div id="settings-business" />
            <CardHeader title="Business details" sub="Shown on bills and reports" action={<TextLink href="/profile/business">Edit</TextLink>} />
            <ul className="flex flex-col gap-3">
              <Info icon="store" title={bakery} sub="Wholesale bakery · since 2019" />
              <Info icon="doc" title={`GSTIN ${state.business?.gstin || "32ABCDE1234F1Z5"}`} sub="FSSAI 11319012000456" />
              <Info icon="pin" title={`Mavoor Road, ${city}`} sub={`Kerala ${state.business?.pin ?? "673004"}`} />
              <Info icon="clock" title="Open 3:00 AM – 9:00 PM" sub="Monday to Saturday" />
            </ul>
            <div className="border-t border-[#ededed] pt-3">
              <p className="text-[13px] font-bold text-[#171a1f]">Billing</p>
              <dl className="mt-2 flex flex-col gap-2 text-[12.5px] font-medium">
                {[["Invoice prefix", "CAF-2026-"], ["Payment terms", "15 days credit"], ["Bank (UPI)", "cafco@okhdfc"]].map(([k, v]) => (
                  <div key={k} className="flex justify-between">
                    <dt className="text-[#6b707a]">{k}</dt>
                    <dd className="font-semibold text-[#171a1f]">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Card>

          <div className="grid gap-4 lg:min-h-0 lg:grid-cols-2">
            {/* Security */}
            <Card className="gap-3">
              <div id="settings-security" />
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
              <div id="settings-notifications" />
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
              <div className="border-t border-[#ededed] pt-3" id="settings-team">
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
        </div>
      </Main>
    </Page>
  );
}

const INPUT = "h-[38px] w-full rounded-[10px] border border-[#cfcfcf] bg-white px-3 text-[13.5px] font-medium text-[#171a1f] outline-none focus-within:border-[#fac02e] focus:border-[#fac02e]";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[12px] font-medium text-[#6b707a]">{label}</span>
      {children}
    </label>
  );
}

function Select({ value, onChange, options, icon }: { value: string; onChange: (v: string) => void; options: string[]; icon?: IconName }) {
  return (
    <div className={cn(INPUT, "relative flex items-center gap-2")}>
      {icon && <Icon name={icon} className="size-4 shrink-0" />}
      <select value={value} onChange={(e) => onChange(e.target.value)} className="min-w-0 flex-1 cursor-pointer appearance-none bg-transparent pr-6 outline-none">
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      <Icon name="chevron" className="pointer-events-none absolute right-3 size-4" />
    </div>
  );
}

function Info({ icon, title, sub }: { icon: IconName; title: string; sub: string }) {
  return (
    <li className="flex items-center gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-[8px] bg-[#fff1d6] text-[#9e6105]">
        <Icon name={icon} className="size-4" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[13.5px] font-semibold text-[#171a1f]">{title}</span>
        <span className="block text-[11.5px] font-medium text-[#6b707a]">{sub}</span>
      </span>
    </li>
  );
}

function SecRow({ icon, title, sub, action }: { icon: IconName; title: string; sub: string; action: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-[8px] bg-[#fff1d6] text-[#9e6105]">
        <Icon name={icon} className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-semibold text-[#171a1f]">{title}</span>
        <span className="block truncate text-[11.5px] font-medium text-[#6b707a]">{sub}</span>
      </span>
      {action}
    </li>
  );
}

function SmallBtn({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="rounded-[8px] border border-[#cfcfcf] bg-white px-2.5 py-1.5 text-[11.5px] font-semibold whitespace-nowrap text-[#171a1f] hover:bg-[#f7f7fa]">
      {children}
    </button>
  );
}

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={cn("relative h-5 w-9 shrink-0 rounded-full transition-colors", on ? "bg-[#fac02e]" : "bg-[#e3e3e3]")}
    >
      <span className={cn("absolute top-0.5 size-4 rounded-full bg-white shadow transition-[left]", on ? "left-[18px]" : "left-0.5")} />
    </button>
  );
}
