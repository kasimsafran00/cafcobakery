"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useDone } from "@/components/app/dialogs";
import { Btn, Card, CardHead, Choices, Field, Foot, FormError, Input, Lines, Notes, Person, Screen, Select, Split, SwitchRow } from "@/components/app/kit";
import { DRIVERS, findShop, num, staffBy } from "@/lib/demo/app";

const KINDS = ["Shop", "Hotel", "Cafe", "Supermarket"] as const;
const TIMES = ["6:30 AM", "7:00 AM", "7:30 AM", "8:00 AM", "9:00 AM"];

/** Add or edit a customer (Figma 1566:8976). */
function CustomerForm() {
  const edit = findShop(useSearchParams().get("edit") ?? "");
  const [kind, setKind] = useState<(typeof KINDS)[number]>(edit?.type ?? "Shop");
  const [f, setF] = useState({ name: edit?.name ?? "", owner: edit?.owner ?? "", phone: edit?.phone ?? "", area: edit?.area ?? "", limit: String(edit?.limit ?? 10000), pays: "15 days", time: edit?.time ?? "6:30 AM", driver: edit?.driver ?? "Arun Kumar", notes: "" });
  const [hi, setHi] = useState(true);
  const [error, setError] = useState("");
  const { finish, dialog } = useDone("/customers", "Back to Customers");
  const set = (k: keyof typeof f) => (v: string) => setF((o) => ({ ...o, [k]: v }));

  return (
    <Screen
      title={edit ? "Edit customer" : "Add customer"}
      sub={edit ? edit.name : "Add a shop, hotel or cafe that buys from you"}
      back="/customers"
      onSubmit={() => {
        if (!f.name.trim()) return setError("Write the shop name.");
        if (f.phone.replace(/\D/g, "").length < 10) return setError("Write a phone number with 10 digits.");
        finish(edit ? "Changes saved" : "Customer added", edit ? `${f.name.trim()} is up to date.` : `${f.name.trim()} can order from you now. The first delivery is tomorrow at ${f.time}.`);
      }}
    >
      <Split>
        <Card className="ui-scroll gap-4">
          <CardHead title="Shop details" />
          <div className="flex flex-col gap-1.5"><span className="text-[13px] font-medium">What kind of place is it</span><Choices label="What kind of place is it" options={KINDS} value={kind} onChange={setKind} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Shop name"><Input autoFocus={!edit} value={f.name} onChange={set("name")} placeholder="Rahman Bakery" /></Field>
            <Field label="Owner name"><Input value={f.owner} onChange={set("owner")} placeholder="Abdul Rahman" /></Field>
            <Field label="Phone"><Input type="tel" value={f.phone} onChange={set("phone")} placeholder="+91 98470 56789" /></Field>
            <Field label="Area"><Input value={f.area} onChange={set("area")} placeholder="Main Road, Calicut" icon="pin" /></Field>
          </div>
          <h2 className="mt-2 text-[19px] leading-[26px] font-bold">Buying and paying</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Can owe you up to"><Input digits prefix="₹" value={f.limit} onChange={set("limit")} /></Field>
            <Field label="Pays in"><Select value={f.pays} onChange={set("pays")} options={["On delivery", "7 days", "15 days", "30 days"]} /></Field>
            <Field label="Deliver at"><Select value={f.time} onChange={set("time")} options={TIMES} /></Field>
            <Field label="Driver"><Select value={f.driver} onChange={set("driver")} options={DRIVERS.map((d) => d.name)} pic={<Person id={staffBy(f.driver)?.photo} name={f.driver} size={26} />} /></Field>
          </div>
          <Field label="Notes"><Notes value={f.notes} onChange={set("notes")} placeholder="Use the back door, ask for Rahman" /></Field>
        </Card>
        <Card tone="yellow" className="ui-scroll gap-5">
          <CardHead title={edit ? "How it looks" : "New customer"} />
          <div className="flex flex-col items-center rounded-[18px] bg-white p-[24px_16px] text-center">
            <Person id={edit?.photo} name={f.name || "?"} size={92} ring="yellow" />
            <p className="mt-4 max-w-full truncate text-[19px] font-bold">{f.name || "Shop name"}</p>
            <p className="max-w-full truncate text-[13px] text-[#62656b]">{kind}{f.area && ` on ${f.area.split(",")[0]}`}</p>
            <p className="max-w-full truncate text-[13px] font-bold">{f.owner}</p>
          </div>
          <Lines rows={[["Can owe up to", `₹${num(Number(f.limit) || 0)}`], ["Pays in", f.pays], [edit ? "Delivery" : "First delivery", edit ? f.time : `Tomorrow, ${f.time}`]]} />
          {!edit && <div className="rounded-[16px] bg-[#fff9e8] p-[12px_14px]"><SwitchRow title="Send a welcome message" sub="On WhatsApp" on={hi} onChange={setHi} /></div>}
          <FormError>{error}</FormError>
          <Foot cancel="/customers"><Btn type="submit">{edit ? "Save changes" : "Add customer"}</Btn></Foot>
        </Card>
      </Split>
      {dialog}
    </Screen>
  );
}

export default function Page() {
  return (
    <Suspense>
      <CustomerForm />
    </Suspense>
  );
}
