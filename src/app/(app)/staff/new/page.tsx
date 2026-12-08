"use client";

import { useState } from "react";
import { Field, FieldRow, FlowButton, FlowCard, FlowPage, Select, TextInput, Workspace, useDone } from "@/components/app/flow";

/** Add staff (Figma 1220:4787). */
export default function AddStaff() {
  const [f, setF] = useState({ name: "", role: "Baker", phone: "", shift: "3:00 AM – 11:00 AM", start: "2026-12-09", access: "Staff access" });
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });
  const { finish, dialog } = useDone("/staff");

  return (
    <FlowPage
      title="Add staff"
      sub="Add a baker, driver or counter staff"
      search="Search name, role, phone..."
      back="/staff"
      onSubmit={() => finish("Staff added", `${f.name} joins as ${f.role.toLowerCase()} on the ${f.shift} shift.`)}
      footer={
        <>
          <FlowButton href="/staff">Cancel</FlowButton>
          <FlowButton primary type="submit">
            Add staff
          </FlowButton>
        </>
      }
    >
      <Workspace full>
        <FlowCard title="New staff member">
          <FieldRow>
            <Field label="Full name">
              <TextInput required placeholder="Naveen K." value={f.name} onChange={(e) => set("name")(e.target.value)} />
            </Field>
            <Field label="Role">
              <Select value={f.role} onChange={set("role")} options={["Baker", "Head baker", "Delivery driver", "Delivery (bike)", "Counter & billing"]} />
            </Field>
          </FieldRow>
          <FieldRow>
            <Field label="Phone">
              <TextInput required type="tel" placeholder="+91 98470 56789" value={f.phone} onChange={(e) => set("phone")(e.target.value)} />
            </Field>
            <Field label="Shift">
              <Select value={f.shift} onChange={set("shift")} options={["3:00 AM – 11:00 AM", "6:00 AM – 2:00 PM", "7:00 AM – 3:00 PM", "8:00 AM – 5:00 PM"]} />
            </Field>
          </FieldRow>
          <FieldRow>
            <Field label="Start date">
              <TextInput type="date" value={f.start} onChange={(e) => set("start")(e.target.value)} />
            </Field>
            <Field label="Access">
              <Select value={f.access} onChange={set("access")} options={["Staff access", "Driver app only", "Manager access"]} />
            </Field>
          </FieldRow>
        </FlowCard>
      </Workspace>
      {dialog}
    </FlowPage>
  );
}
