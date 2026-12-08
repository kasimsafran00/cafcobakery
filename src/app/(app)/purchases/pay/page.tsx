"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Field, FieldRow, FlowButton, FlowCard, FlowPage, ReviewCard, Select, TextInput, Workspace, useDone } from "@/components/app/flow";
import { SUPPLIERS, rupees } from "@/lib/demo/flows";

/** Supplier payment (Figma 1220:4052). */
function SupplierPayment() {
  const params = useSearchParams();
  const owing = SUPPLIERS.filter((s) => s.due > 0);
  const first = owing.find((s) => s.name === params.get("supplier")) ?? owing[0];
  const [name, setName] = useState(first.name);
  const s = SUPPLIERS.find((x) => x.name === name)!;
  const [amount, setAmount] = useState(String(first.due));
  const [method, setMethod] = useState("UPI");
  const [ref, setRef] = useState("");
  const { finish, dialog } = useDone("/purchases");
  const due = s.note.startsWith("Due") ? s.note.replace("Due ", "") : "On delivery";

  return (
    <FlowPage
      title="Supplier payment"
      sub="Pay a supplier and keep your books up to date"
      search="Search PO no, supplier, item..."
      back="/purchases"
      onSubmit={() => finish("Payment recorded", `${rupees(Number(amount) || 0)} paid to ${name} by ${method}.`)}
      footer={
        <>
          <FlowButton href="/purchases">Cancel</FlowButton>
          <FlowButton primary type="submit">
            Record payment
          </FlowButton>
        </>
      }
    >
      <Workspace>
        <FlowCard title="Record supplier payment">
          <FieldRow>
            <Field label="Supplier">
              <Select
                value={name}
                onChange={(v) => {
                  setName(v);
                  setAmount(String(SUPPLIERS.find((x) => x.name === v)!.due));
                }}
                options={owing.map((x) => x.name)}
              />
            </Field>
            <Field label="Amount (₹)">
              <TextInput inputMode="numeric" required value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ""))} />
            </Field>
          </FieldRow>
          <FieldRow>
            <Field label="Payment method">
              <Select value={method} onChange={setMethod} options={["UPI", "Bank transfer", "Cash", "Cheque"]} />
            </Field>
            <Field label="Reference">
              <TextInput placeholder="UTR or cheque no." value={ref} onChange={(e) => setRef(e.target.value)} />
            </Field>
          </FieldRow>
        </FlowCard>
        <ReviewCard
          items={[
            ["Outstanding", rupees(s.due)],
            ["Due date", due],
            ["Type", "Supplier payable"],
          ]}
          note="Record a payment only after your bank confirms it."
        />
      </Workspace>
      {dialog}
    </FlowPage>
  );
}

export default function Page() {
  return (
    <Suspense>
      <SupplierPayment />
    </Suspense>
  );
}
