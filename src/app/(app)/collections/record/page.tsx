"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Field, FieldRow, FlowButton, FlowCard, FlowPage, ReviewCard, Select, TextInput, Workspace, useDone } from "@/components/app/flow";
import { rupees } from "@/lib/demo/flows";
import { CUSTOMERS, OWING } from "@/lib/demo/screens";

const PEOPLE = [...OWING.map((o) => ({ name: o.name, amount: o.amount })), ...CUSTOMERS.filter((c) => !OWING.some((o) => o.name === c.name)).map((c) => ({ name: c.name, amount: c.balance }))];

/** Record payment (Figma 1220:4262). */
function RecordPayment() {
  const params = useSearchParams();
  const first = PEOPLE.find((o) => o.name === params.get("customer")) ?? PEOPLE[0];
  const [name, setName] = useState(first.name);
  const [amount, setAmount] = useState(String(first.amount));
  const [method, setMethod] = useState("UPI");
  const [date, setDate] = useState("2026-12-08");
  const [ref, setRef] = useState("");
  const [alloc, setAlloc] = useState("Oldest bill first");
  const back = params.get("from") ?? "/collections";
  const { finish, dialog } = useDone(back);

  return (
    <FlowPage
      title="Record payment"
      sub="Log cash or UPI received from a customer"
      search="Search customer or bill no..."
      back={back}
      onSubmit={() => finish("Payment saved", `${rupees(Number(amount) || 0)} from ${name} recorded. A receipt has been generated.`)}
      footer={
        <>
          <FlowButton href={back}>Cancel</FlowButton>
          <FlowButton primary type="submit">
            Save payment
          </FlowButton>
        </>
      }
    >
      <Workspace>
        <FlowCard title="Payment information">
          <FieldRow>
            <Field label="Customer">
              <Select
                value={name}
                onChange={(v) => {
                  setName(v);
                  setAmount(String(PEOPLE.find((o) => o.name === v)!.amount));
                }}
                options={PEOPLE.map((o) => o.name)}
              />
            </Field>
            <Field label="Amount received (₹)">
              <TextInput inputMode="numeric" required value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ""))} />
            </Field>
          </FieldRow>
          <FieldRow>
            <Field label="Payment method">
              <Select value={method} onChange={setMethod} options={["UPI", "Cash", "Cheque", "Bank transfer"]} />
            </Field>
            <Field label="Payment date">
              <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </Field>
          </FieldRow>
          <FieldRow>
            <Field label="Reference">
              <TextInput placeholder="UPI ref or cheque no." value={ref} onChange={(e) => setRef(e.target.value)} />
            </Field>
            <Field label="Allocation">
              <Select value={alloc} onChange={setAlloc} options={["Oldest bill first", "Newest bill first", "Keep as advance"]} />
            </Field>
          </FieldRow>
        </FlowCard>
        <ReviewCard
          items={[
            ["Receipt type", "Customer collection"],
            ["Allocation", alloc],
            ["Receipt", "Generated on save"],
          ]}
          note="Check the received amount and payment reference before recording."
        />
      </Workspace>
      {dialog}
    </FlowPage>
  );
}

export default function Page() {
  return (
    <Suspense>
      <RecordPayment />
    </Suspense>
  );
}
