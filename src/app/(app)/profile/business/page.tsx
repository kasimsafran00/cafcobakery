"use client";

import { useState } from "react";
import { Logo } from "@/components/onboarding/Logo";
import { useDone } from "@/components/app/dialogs";
import { Btn, Card, CardHead, Choices, Field, Foot, Input, Lines, Screen, Select, Split, SwitchRow } from "@/components/app/kit";
import { useOnboarding } from "@/lib/onboarding/store";
import { rs } from "@/lib/demo/app";

const LINES = [["Milk bread", 60, 40], ["Soft buns", 40, 48], ["Cream cake", 2, 420]] as const;

/** Business settings (Figma 1568:10229). */
export default function BusinessSettings() {
  const { state, update } = useOnboarding();
  const b = state.business;
  const [f, setF] = useState({ name: b?.name || "CAFCO Bakery", gst: b?.gstin || "32ABCDE1234F1Z5", phone: "+91 98765 43210", email: "hello@cafco.in", address: "Beach Road, Kozhikode, Kerala 673032", tax: "5%", days: "15 days", next: "BIL-1053", upi: "cafco@upi" });
  const [send, setSend] = useState<"WhatsApp" | "SMS" | "Email" | "Print only">("WhatsApp");
  const [stop, setStop] = useState(true);
  const [remind, setRemind] = useState(true);
  const set = (k: keyof typeof f) => (v: string) => setF((o) => ({ ...o, [k]: v }));
  const { finish, dialog } = useDone("/profile", "Back to Profile");
  const sum = LINES.reduce((s, [, q, r]) => s + q * r, 0);
  const tax = Math.round((sum * parseInt(f.tax)) / 100);

  return (
    <Screen title="Business settings" sub="What shops see on your bills" back="/profile" onSubmit={() => { if (b) update({ business: { ...b, name: f.name.trim(), gstin: f.gst.trim() } }); finish("Changes saved", "New bills will use these details."); }}>
      <Split>
        <Card className="ui-scroll gap-4">
          <CardHead title="Your business" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Business name"><Input required value={f.name} onChange={set("name")} /></Field>
            <Field label="GST number"><Input value={f.gst} onChange={set("gst")} /></Field>
            <Field label="Phone"><Input type="tel" value={f.phone} onChange={set("phone")} /></Field>
            <Field label="Email"><Input type="email" value={f.email} onChange={set("email")} /></Field>
            <Field label="Address" className="sm:col-span-2"><Input value={f.address} onChange={set("address")} icon="pin" /></Field>
          </div>
          <h2 className="mt-2 text-[22px] leading-[30px] font-bold">Bills and payments</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Tax on bills"><Select value={f.tax} onChange={set("tax")} options={["0%", "5%", "12%", "18%"]} /></Field>
            <Field label="Shops pay in"><Select value={f.days} onChange={set("days")} options={["On delivery", "7 days", "15 days", "30 days"]} /></Field>
            <Field label="Next bill number"><Input value={f.next} onChange={set("next")} /></Field>
            <Field label="UPI for payments"><Input value={f.upi} onChange={set("upi")} /></Field>
          </div>
          <div className="flex flex-col gap-1.5"><span className="text-[15px] font-medium">Send bills by</span><Choices label="Send bills by" options={["WhatsApp", "SMS", "Email", "Print only"] as const} value={send} onChange={setSend} /></div>
          <div className="mt-1 flex flex-col gap-4 rounded-[18px] bg-[#f6f4ee] p-4">
            <SwitchRow title="Stop bills for shops that pay very late" sub="You can still allow one by hand" on={stop} onChange={setStop} />
            <SwitchRow title="Send reminders for me" sub="On WhatsApp, 2 days before the due date" on={remind} onChange={setRemind} />
          </div>
        </Card>
        <Card tone="yellow" className="ui-scroll gap-4">
          <CardHead title="How your bill looks" />
          <div className="rounded-[18px] bg-white p-5 text-[15px]">
            <Logo size={0.55} />
            <p className="mt-3 text-[17px] font-bold">{f.name}</p>
            <p className="text-[14px] text-[#62656b]">{f.address}</p>
            <p className="mb-4 text-[14px] text-[#62656b]">GST {f.gst}</p>
            <div className="flex justify-between border-y border-[#ece9e2] py-3"><b>{f.next}</b><span>Thu 24 Dec</span></div>
            <ul className="flex flex-col gap-3 py-4">{LINES.map(([n, q, r]) => <li key={n} className="flex justify-between"><span>{n} × {q}</span><b>{rs(q * r)}</b></li>)}<li className="flex justify-between text-[#62656b]"><span>Tax ({f.tax})</span><span>{rs(tax)}</span></li></ul>
            <div className="flex items-baseline justify-between border-t border-[#ece9e2] pt-3"><b>Total</b><b className="text-[23px]">{rs(sum + tax)}</b></div>
          </div>
          <Lines rows={[["Pay by UPI", f.upi], ["Pay in", f.days]]} />
          <Foot cancel="/profile"><Btn type="submit">Save changes</Btn></Foot>
        </Card>
      </Split>
      {dialog}
    </Screen>
  );
}
