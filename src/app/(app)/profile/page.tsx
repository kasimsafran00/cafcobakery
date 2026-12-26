"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { AlertSwitches } from "@/components/app/AlertSwitches";
import { Confirm, FormDialog } from "@/components/app/dialogs";
import { Btn, Card, CardHead, Choices, Field, Foot, FormError, Input, Lines, Screen, Split, TextLink, muted, useToast } from "@/components/app/kit";
import { Me } from "@/components/app/me";
import { useOnboarding } from "@/lib/onboarding/store";
import { clearProfilePhoto, saveProfilePhoto, useProfilePhoto } from "@/lib/profile/photo";
import { usePrefs } from "@/lib/profile/prefs";

type Edit = "name" | "phone" | "email" | "language" | "dayStart";
const FORM: Record<Edit, { title: string; sub: string; label: string }> = {
  name: { title: "Change name", sub: "This name shows on bills you make", label: "Full name" },
  phone: { title: "Change phone", sub: "We use it when you sign in", label: "New phone" },
  email: { title: "Change email", sub: "Reports and receipts go here", label: "New email" },
  language: { title: "Language", sub: "For the whole app", label: "Language" },
  dayStart: { title: "Your day starts at", sub: "Sales before this time count for the day before", label: "Time" },
};
const LANGUAGES = ["English", "Malayalam", "Hindi", "Tamil"];

/** Profile (Figma 1568:9689). */
export default function Profile() {
  const say = useToast();
  const router = useRouter();
  const { state, update, reset } = useOnboarding();
  const { prefs, set } = usePrefs();
  const photo = useProfilePhoto();
  const file = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [edit, setEdit] = useState<Edit | null>(null);
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [leaving, setLeaving] = useState(false);
  const name = state.account?.name ?? "Ameen M.";
  const now: Record<Edit, string> = { name, phone: prefs.phone, email: prefs.email, language: prefs.language, dayStart: prefs.dayStart };

  const open = (k: Edit) => {
    setValue(now[k]);
    setError("");
    setEdit(k);
  };
  const save = () => {
    const v = value.trim();
    if (!v) return setError("This can't be empty.");
    if (edit === "phone" && v.replace(/\D/g, "").length < 10) return setError("Write a phone number with 10 digits.");
    if (edit === "email" && !/^\S+@\S+\.\S+$/.test(v)) return setError("That email doesn't look right.");
    if (edit === "name") update((s) => (s.account ? { account: { ...s.account, name: v } } : {}));
    else set({ [edit!]: v });
    setEdit(null);
    say("Saved");
  };
  const pickPhoto = async (f?: File) => {
    if (!f) return;
    setBusy(true);
    try {
      await saveProfilePhoto(f);
      say("Photo changed");
    } catch (e) {
      say(e instanceof Error ? e.message : "Couldn't save that photo");
    } finally {
      setBusy(false);
      if (file.current) file.current.value = "";
    }
  };

  const rows: [string, string, () => void][] = [
    ["Full name", name, () => open("name")],
    ["Phone", prefs.phone, () => open("phone")],
    ["Email", prefs.email, () => open("email")],
    ["Language", prefs.language, () => open("language")],
    ["Your day starts at", prefs.dayStart, () => open("dayStart")],
    ["Password", "Changed 2 months ago", () => router.push("/profile/password")],
  ];

  return (
    <Screen title="Profile" sub="Your details and how CAFCO works for you" search="Search" action={<Btn icon="settings" href="/settings">Settings</Btn>}>
      <Split>
        <div className="flex min-w-0 flex-col gap-4 lg:min-h-0">
          <Card tone="yellow" className="shrink-0 flex-row! flex-wrap items-center gap-7 px-7! sm:flex-nowrap lg:h-[230px]">
            <button type="button" onClick={() => file.current?.click()} aria-label={photo ? "Change profile photo" : "Add profile photo"} className="group relative rounded-full">
              <Me size={168} ring="white" />
              <span className={`absolute inset-0 grid place-items-center rounded-full bg-[#17181a]/50 text-[15px] font-bold text-white transition-opacity ${busy ? "" : "opacity-0 group-hover:opacity-100"}`}>{busy ? "Saving…" : "Change photo"}</span>
            </button>
            <div className="min-w-0 flex-1 basis-full sm:basis-0">
              <h2 className="truncate text-[31px] leading-10 font-bold tracking-[-0.02em]">{name}</h2>
              <p className={`text-[16px] ${muted}`}>Manager at {state.business?.name || "CAFCO"}, since 2021</p>
              <div className="mt-6 flex flex-wrap items-center gap-6">
                <Btn onClick={() => open("name")}>Edit profile</Btn>
                <TextLink onClick={() => file.current?.click()}>Change photo</TextLink>
                {photo && <TextLink tone="red" onClick={() => { clearProfilePhoto(); say("Photo removed"); }}>Remove photo</TextLink>}
              </div>
              <input ref={file} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => pickPhoto(e.target.files?.[0])} />
            </div>
          </Card>
          <Card className="ui-scroll flex-1">
            <CardHead title="Your details" />
            <dl className="mt-2 flex flex-1 flex-col divide-y divide-[#ece9e2]">
              {rows.map(([k, v, go]) => (
                <div key={k} className="grid sm:max-h-[92px] min-h-[56px] flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:grid-cols-[200px_minmax(0,1fr)_auto]">
                  <dt className={`text-[16px] max-sm:hidden ${muted}`}>{k}</dt><dd className="truncate text-[17px] font-bold">{v}</dd><TextLink onClick={go} aria-label={`Change ${k.toLowerCase()}`}>Change</TextLink>
                </div>
              ))}
            </dl>
          </Card>
        </div>
        <div className="flex min-w-0 flex-col gap-4 lg:min-h-0">
          <Card tone="dark" className="shrink-0 lg:h-[250px]">
            <CardHead title="Your business" />
            <Lines className="mt-4" rows={[["Name", state.business?.name || "CAFCO Bakery"], ["Plan", "Growth"], ["Next payment", "1 Jan"]]} />
            <Foot><Btn tone="yellow" href="/profile/business">Business settings</Btn></Foot>
          </Card>
          <Card className="ui-scroll flex-1">
            <CardHead title="Tell me about" />
            <AlertSwitches />
            <div className="mt-4 border-t border-[#ece9e2] pt-4"><TextLink tone="red" onClick={() => setLeaving(true)}>Sign out</TextLink></div>
          </Card>
        </div>
      </Split>
      {edit && (
        <FormDialog open onClose={() => setEdit(null)} width={480} title={FORM[edit].title} sub={FORM[edit].sub} action="Save" onDone={save}>
          {edit === "language" || edit === "dayStart" ? (
            <Choices label={FORM[edit].label} options={edit === "language" ? LANGUAGES : ["4:00 AM", "5:00 AM", "6:00 AM", "7:00 AM"]} value={value} onChange={setValue} />
          ) : (
            <Field label={FORM[edit].label}><Input autoFocus type={edit === "email" ? "email" : edit === "phone" ? "tel" : "text"} value={value} onChange={setValue} /></Field>
          )}
          <FormError>{error}</FormError>
        </FormDialog>
      )}
      <Confirm open={leaving} onClose={() => setLeaving(false)} width={440} title="Sign out?" text="You can sign in again any time with your phone or email." yes="Sign out" no="Stay" onYes={() => { reset(); router.push("/sign-in"); }} />
    </Screen>
  );
}
