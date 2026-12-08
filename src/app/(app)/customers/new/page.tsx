"use client";

import { useState } from "react";
import { Field, FieldRow, FlowButton, FlowCard, FlowPage, ReviewCard, Select, TextInput, Workspace, useDone } from "@/components/app/flow";

/** Add customer (Figma 1220:4157). */
export default function AddCustomer() {
  const [f, setF] = useState({ name: "", type: "Retail", phone: "", area: "", limit: "10000", terms: "15 days credit" });
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });
  const { finish, dialog } = useDone("/customers");

  return (
    <FlowPage
      title="Add customer"
      sub="Add a shop, hotel or café you supply"
      search="Search customer, phone, area..."
      back="/customers"
      onSubmit={() => finish("Customer added", `${f.name} is now in your customer list.`)}
      footer={
        <>
          <FlowButton href="/customers">Cancel</FlowButton>
          <FlowButton primary type="submit">
            Add customer
          </FlowButton>
        </>
      }
    >
      <Workspace>
        <FlowCard title="Customer information">
          <FieldRow>
            <Field label="Customer name">
              <TextInput required placeholder="Rahman Bakery" value={f.name} onChange={(e) => set("name")(e.target.value)} />
            </Field>
            <Field label="Business type">
              <Select value={f.type} onChange={set("type")} options={["Retail", "Hotel", "Café"]} />
            </Field>
          </FieldRow>
          <FieldRow>
            <Field label="Phone">
              <TextInput required type="tel" placeholder="+91 98470 56789" value={f.phone} onChange={(e) => set("phone")(e.target.value)} />
            </Field>
            <Field label="Area">
              <TextInput placeholder="Main Road" value={f.area} onChange={(e) => set("area")(e.target.value)} />
            </Field>
          </FieldRow>
          <FieldRow>
            <Field label="Credit limit (₹)">
              <TextInput inputMode="numeric" value={f.limit} onChange={(e) => set("limit")(e.target.value.replace(/[^0-9]/g, ""))} />
            </Field>
            <Field label="Payment terms">
              <Select value={f.terms} onChange={set("terms")} options={["15 days credit", "7 days credit", "Pay on delivery"]} />
            </Field>
          </FieldRow>
        </FlowCard>
        <ReviewCard
          items={[
            ["Account type", "Wholesale"],
            ["Opening balance", "₹0"],
            ["Status", "Active"],
          ]}
          note="We'll send them a welcome message with their account details."
        />
      </Workspace>
      {dialog}
    </FlowPage>
  );
}
