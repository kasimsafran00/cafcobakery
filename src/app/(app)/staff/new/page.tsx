"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useRef, useState } from "react";
import { useDone } from "@/components/app/dialogs";
import { Btn, Card, CardHead, Choices, Field, Foot, FormError, Input, Person, Screen, Select, Split, SwitchRow, TextLink, Who, muted } from "@/components/app/kit";
import { STAFF, num, slug } from "@/lib/demo/app";

const JOBS = ["Driver", "Stock", "Packing", "Billing"] as const;
type Job = (typeof JOBS)[number];
const USES = [["Deliveries", "See stops and routes"], ["Take payments", "Save cash and UPI from shops"], ["Make bills", "New bills for shops"], ["Stock", "Count and check items"], ["Reports", "Sales and profit"]] as const;
const DEFAULTS: Record<Job, string[]> = { Driver: ["Deliveries", "Take payments"], Stock: ["Stock"], Packing: ["Stock"], Billing: ["Make bills", "Take payments"] };

/** Add or edit a team member (Figma 1568:7988). */
function StaffForm() {
  const who = useSearchParams().get("edit");
  const edit = STAFF.find((s) => s.name === who);
  const [job, setJob] = useState<Job>(edit ? (edit.job === "Drivers" ? "Driver" : edit.role === "Packing" ? "Packing" : edit.job === "Stock" ? "Stock" : "Billing") : "Driver");
  const [f, setF] = useState({ name: edit?.name ?? "", phone: edit?.phone ?? "", start: "2027-01-01", shift: edit && !edit.leave ? edit.shift : "6 AM to 2 PM", salary: edit ? num(edit.salary) : "22000", payday: "1st of the month", van: "Van, KL 11 AB 7730", licence: "" });
  const [uses, setUses] = useState(DEFAULTS[job]);
  const [photo, setPhoto] = useState("");
  const [error, setError] = useState("");
  const file = useRef<HTMLInputElement>(null);
  const back = edit ? `/staff/${slug(edit.name)}` : "/staff";
  const { finish, dialog } = useDone(back, edit ? "Done" : "Back to Staff");
  const set = (k: keyof typeof f) => (v: string) => setF((o) => ({ ...o, [k]: v }));

  return (
    <Screen
      title={edit ? "Edit staff" : "Add staff"}
      sub={edit ? edit.name : "Someone new in your team"}
      back={back}
      onSubmit={() => {
        if (!f.name.trim()) return setError("Write their full name.");
        if (f.phone.replace(/\D/g, "").length < 10) return setError("Write a phone number with 10 digits.");
        finish(edit ? "Changes saved" : "Staff added", edit ? `${f.name.trim()} is up to date.` : `${f.name.trim()} will get a message with a link to the phone app.`);
      }}
    >
      <Split>
        <Card className="ui-scroll gap-4">
          <CardHead title="Personal details" />
          <Who
            className="rounded-[18px] bg-[#f6f4ee] p-4"
            // eslint-disable-next-line @next/next/no-img-element
            pic={photo ? <img src={photo} alt="" className="size-20 rounded-full object-cover" /> : <Person id={edit?.photo} name={f.name || "?"} size={80} ring="white" />}
            title="Photo"
            sub="Drivers show this photo to shops"
            right={<><TextLink onClick={() => file.current?.click()}>{photo || edit ? "Change photo" : "Add photo"}</TextLink><input ref={file} type="file" accept="image/*" hidden onChange={(e) => { const p = e.target.files?.[0]; if (p) setPhoto(URL.createObjectURL(p)); }} /></>}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name"><Input autoFocus={!edit} value={f.name} onChange={set("name")} placeholder="Anas Rahim" /></Field>
            <Field label="Phone"><Input type="tel" value={f.phone} onChange={set("phone")} placeholder="+91 97460 88231" /></Field>
          </div>
          <div className="flex flex-col gap-1.5"><span className="text-[15px] font-medium">What will they do</span><Choices label="What will they do" options={JOBS} value={job} onChange={(j) => { setJob(j); setUses(DEFAULTS[j]); }} /></div>
          <h2 className="mt-2 text-[22px] leading-[30px] font-bold">Work and salary</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {!edit && <Field label="Starts on"><Input type="date" value={f.start} onChange={set("start")} /></Field>}
            <Field label="Shift"><Select value={f.shift} onChange={set("shift")} options={["5 AM to 1 PM", "6 AM to 2 PM", "7 AM to 3 PM", "8 AM to 5 PM"]} /></Field>
            <Field label="Salary each month"><Input digits prefix="₹" value={f.salary} onChange={set("salary")} /></Field>
            <Field label="Pay on"><Select value={f.payday} onChange={set("payday")} options={["1st of the month", "5th of the month", "Last day of the month"]} /></Field>
            {job === "Driver" && (
              <>
                <Field label="Vehicle"><Select value={f.van} onChange={set("van")} options={["Van, KL 11 AB 7730", "Van, KL 11 AB 4421", "Van, KL 11 AB 2290", "Bike, KL 11 BC 1180"]} /></Field>
                <Field label="Licence number"><Input value={f.licence} onChange={set("licence")} placeholder="KL11 20190004412" /></Field>
              </>
            )}
          </div>
        </Card>
        <Card tone="yellow" className="ui-scroll gap-5">
          <CardHead title="What they can use" sub="In the phone app" />
          <div className="flex flex-col gap-4 rounded-[18px] bg-[#fff9e8] p-4">{USES.map(([t, s]) => <SwitchRow key={t} title={t} sub={s} on={uses.includes(t)} onChange={(v) => setUses(v ? [...uses, t] : uses.filter((x) => x !== t))} />)}</div>
          {!edit && <div className="flex items-baseline justify-between text-[15px]"><span className={muted}>Team size after this</span><b>9 people</b></div>}
          <FormError>{error}</FormError>
          <Foot cancel={back}><Btn type="submit">{edit ? "Save changes" : "Add to team"}</Btn></Foot>
        </Card>
      </Split>
      {dialog}
    </Screen>
  );
}

export default function Page() {
  return (
    <Suspense>
      <StaffForm />
    </Suspense>
  );
}
