"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Field, FieldRow, FlowButton, FlowCard, FlowPage, ReviewCard, Select, TextInput, Workspace, useDone } from "@/components/app/flow";
import { BILLS_WEEK, CUSTOMERS } from "@/lib/demo/screens";

/** New delivery (Figma 1220:4577); also used to reschedule a drop. */
function NewDelivery() {
  const params = useSearchParams();
  const names = ["Rahman Bakery", ...CUSTOMERS.map((c) => c.name)];
  const [customer, setCustomer] = useState(names.find((n) => n === params.get("customer")) ?? "Crown Foods");
  const bills = BILLS_WEEK.filter((b) => b.customer === customer).slice(0, 4).map((b) => b.no);
  const [bill, setBill] = useState(bills[0] ?? "No bill yet");
  const [driver, setDriver] = useState("Arun");
  const [route, setRoute] = useState("Route 2");
  const [date, setDate] = useState(params.get("reschedule") ? "2026-12-09" : "2026-12-08");
  const [slot, setSlot] = useState("12:00–12:30");
  const reschedule = !!params.get("reschedule");
  const back = params.get("from") ?? "/deliveries";
  const { finish, dialog } = useDone(back);

  return (
    <FlowPage
      title={reschedule ? "Reschedule delivery" : "New delivery"}
      sub={reschedule ? `Move ${customer}'s drop to another slot` : "Schedule a drop for a customer"}
      search="Search customer, driver, route..."
      back={back}
      onSubmit={() => finish(reschedule ? "Delivery moved" : "Delivery created", `${customer} · ${slot} on ${new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })} with ${driver}.`)}
      footer={
        <>
          <FlowButton href={back}>Cancel</FlowButton>
          <FlowButton primary type="submit">
            {reschedule ? "Save new slot" : "Create delivery"}
          </FlowButton>
        </>
      }
    >
      <Workspace>
        <FlowCard title="Delivery details">
          <FieldRow>
            <Field label="Customer">
              <Select
                value={customer}
                onChange={(v) => {
                  setCustomer(v);
                  setBill(BILLS_WEEK.find((b) => b.customer === v)?.no ?? "No bill yet");
                }}
                options={names}
              />
            </Field>
            <Field label="Bill">
              <Select value={bill} onChange={setBill} options={bills.length ? bills : ["No bill yet"]} />
            </Field>
          </FieldRow>
          <FieldRow>
            <Field label="Driver">
              <Select value={driver} onChange={setDriver} options={["Arun", "Ravi", "Sajid"]} />
            </Field>
            <Field label="Route">
              <Select value={route} onChange={setRoute} options={["Route 1", "Route 2", "Route 3"]} />
            </Field>
          </FieldRow>
          <FieldRow>
            <Field label="Delivery date">
              <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </Field>
            <Field label="Time window">
              <Select value={slot} onChange={setSlot} options={["11:30–12:00", "12:00–12:30", "12:30–1:00", "6:00–6:30 AM", "7:00–7:30 AM"]} />
            </Field>
          </FieldRow>
        </FlowCard>
        <ReviewCard title="Before you continue" note="Review customer, bill and delivery window before assigning the drop." />
      </Workspace>
      {dialog}
    </FlowPage>
  );
}

export default function Page() {
  return (
    <Suspense>
      <NewDelivery />
    </Suspense>
  );
}
