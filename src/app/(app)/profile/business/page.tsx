"use client";

import { useState } from "react";
import { Field, FieldRow, FlowButton, FlowCard, FlowPage, ReviewCard, Select, TextInput, Workspace, useDone } from "@/components/app/flow";

/** Business settings (Figma 1220:4997). */
export default function BusinessSettings() {
  const [f, setF] = useState({ name: "CAFCO Bakery", address: "Mavoor Road, Kozhikode", gstin: "32ABCDE1234F1Z5", fssai: "11319012000456", prefix: "CAF-2026-", terms: "15 days credit" });
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });
  const { finish, dialog } = useDone("/profile");

  return (
    <FlowPage
      title="Business settings"
      sub="Your bakery's name, address, GST and hours"
      search="Search settings..."
      back="/profile"
      onSubmit={() => finish("Changes saved", "Your business details are updated on new bills and reports.")}
      footer={
        <>
          <FlowButton href="/profile">Cancel</FlowButton>
          <FlowButton primary type="submit">
            Save business
          </FlowButton>
        </>
      }
    >
      <Workspace>
        <FlowCard title="Business information">
          <FieldRow>
            <Field label="Business name">
              <TextInput required value={f.name} onChange={(e) => set("name")(e.target.value)} />
            </Field>
            <Field label="Address">
              <TextInput value={f.address} onChange={(e) => set("address")(e.target.value)} />
            </Field>
          </FieldRow>
          <FieldRow>
            <Field label="GSTIN">
              <TextInput maxLength={15} value={f.gstin} onChange={(e) => set("gstin")(e.target.value.toUpperCase())} />
            </Field>
            <Field label="FSSAI">
              <TextInput maxLength={14} inputMode="numeric" value={f.fssai} onChange={(e) => set("fssai")(e.target.value.replace(/[^0-9]/g, ""))} />
            </Field>
          </FieldRow>
          <FieldRow>
            <Field label="Invoice prefix">
              <TextInput value={f.prefix} onChange={(e) => set("prefix")(e.target.value)} />
            </Field>
            <Field label="Payment terms">
              <Select value={f.terms} onChange={set("terms")} options={["15 days credit", "7 days credit", "Pay on delivery"]} />
            </Field>
          </FieldRow>
        </FlowCard>
        <ReviewCard title="Before you continue" note="Business details are shown on your bills and reports. Changes apply to new bills only." />
      </Workspace>
      {dialog}
    </FlowPage>
  );
}
