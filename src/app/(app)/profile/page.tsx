"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Icon, type IconName } from "@/components/app/icons";
import { Button, Card, CardHeader, Chip, Main, Page, PageHeader, Spacer, TextLink, Toolbar, useToast } from "@/components/app/kit";
import { Field, INPUT, Info, Select } from "@/components/app/settings-ui";
import { cn } from "@/components/ui/cn";
import { initials } from "@/components/onboarding/BakeryScene";
import { useOnboarding } from "@/lib/onboarding/store";
import { clearProfilePhoto, saveProfilePhoto, useProfilePhoto } from "@/lib/profile/photo";

const ACTIVITY: { icon: IconName; title: string; sub: string; when: string }[] = [
  { icon: "doc", title: "Created bill #BIL-1052", sub: "Hotel Paragon · ₹12,480", when: "10:42 AM" },
  { icon: "check", title: "Recorded payment", sub: "Green Mart · ₹14,000 by UPI", when: "9:58 AM" },
  { icon: "store", title: "Raised purchase order PO-0418", sub: "Kerala Sugars · ₹46,200", when: "Yesterday" },
  { icon: "pin", title: "Planned 3 delivery routes", sub: "12 drops for today", when: "Yesterday" },
  { icon: "lock", title: "Signed in on Pixel 8", sub: "Kozhikode", when: "Today, 7:12 AM" },
];

export default function ProfilePage() {
  const say = useToast();
  const router = useRouter();
  const { state, reset } = useOnboarding();
  const name = state.account?.name ?? "Ameen M.";
  const bakery = state.business?.name ?? "CAFCO Bakery";
  const city = state.business?.city ?? "Kozhikode";
  const [form, setForm] = useState({ name, role: "Manager", phone: "+91 98470 12345", email: "ameen@cafcobakery.in" });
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
      <PageHeader title="My profile" sub="Your photo, details and business" search="Search..." />
      <Main>
        <Toolbar>
          <Spacer />
          <Button icon="settings" onClick={() => router.push("/settings")}>
            Settings
          </Button>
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
          <Card className="gap-4">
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
            </div>
            <p className="mt-auto flex items-center gap-2 rounded-[10px] bg-[#f7f5f1] px-3 py-2.5 text-[12.5px] font-medium text-[#4a4f57]">
              <Icon name="settings" className="size-4 shrink-0" />
              Password, alerts, language and team access are in
              <Link href="/settings" className="font-semibold text-[#171a1f] underline">Settings</Link>
            </p>
          </Card>

          {/* Business */}
          <Card className="gap-3">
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

          {/* Recent activity */}
          <Card className="gap-3">
            <CardHeader title="Your recent activity" sub="What you did in CAFCO lately" />
            <ul className="flex flex-col divide-y divide-[#ededed]">
              {ACTIVITY.map((a) => (
                <li key={a.title} className="flex items-center gap-3 py-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-[8px] bg-[#fff1d6] text-[#9e6105]">
                    <Icon name={a.icon} className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-semibold text-[#171a1f]">{a.title}</span>
                    <span className="block truncate text-[11.5px] font-medium text-[#6b707a]">{a.sub}</span>
                  </span>
                  <span className="text-[12px] font-medium whitespace-nowrap text-[#6b707a]">{a.when}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </Main>
    </Page>
  );
}
