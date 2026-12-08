"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Field, FieldRow, FlowButton, FlowCard, FlowPage, Line, Qty, ReviewCard, Select, TextInput, Workspace, useDone } from "@/components/app/flow";
import { PRICE_LIST, rupees } from "@/lib/demo/flows";
import { CUSTOMERS } from "@/lib/demo/screens";

/** New bill (Figma "CAFCO flow / New bill" 1220:3737). */
function NewBill() {
  const params = useSearchParams();
  const first = CUSTOMERS.find((c) => c.name === params.get("customer"))?.name ?? "Hotel Paragon";
  const [customer, setCustomer] = useState(first);
  const [date, setDate] = useState("2026-12-08");
  const [terms, setTerms] = useState("15 days credit");
  const [status, setStatus] = useState("Due");
  const [qty, setQty] = useState<Record<string, number>>({ "Milk Bread": 60, Bun: 40, "Cake (Assorted)": 2 });
  const lines = PRICE_LIST.filter((p) => qty[p.name] !== undefined);
  const total = lines.reduce((s, p) => s + p.rate * (qty[p.name] ?? 0), 0);
  const { finish, dialog } = useDone("/sales");
  const extra = PRICE_LIST.find((p) => qty[p.name] === undefined);

  return (
    <FlowPage
      title="New bill"
      sub="Bill a customer for today's delivery"
      search="Search bill no, customer, product..."
      back="/sales"
      onSubmit={() => finish("Bill created", `${rupees(total)} billed to ${customer}, saved as ${status}.`)}
      footer={
        <>
          <FlowButton href="/sales">Cancel</FlowButton>
          <FlowButton primary type="submit">
            Create bill
          </FlowButton>
        </>
      }
    >
      <Workspace>
        <FlowCard title="Customer & billing">
          <FieldRow>
            <Field label="Customer">
              <Select value={customer} onChange={setCustomer} options={CUSTOMERS.map((c) => c.name)} />
            </Field>
            <Field label="Invoice date">
              <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </Field>
          </FieldRow>
          <FieldRow>
            <Field label="Payment terms">
              <Select value={terms} onChange={setTerms} options={["15 days credit", "7 days credit", "Pay on delivery"]} />
            </Field>
            <Field label="Payment status">
              <Select value={status} onChange={setStatus} options={["Due", "Paid"]} />
            </Field>
          </FieldRow>
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-bold text-[#202326]">Items to bill</h2>
            {extra && (
              <button type="button" onClick={() => setQty({ ...qty, [extra.name]: 10 })} className="text-[13px] font-semibold text-[#97570f] underline">
                + Add {extra.name}
              </button>
            )}
          </div>
          <div>
            {lines.map((p, i) => (
              <Line
                key={p.name}
                last={i === lines.length - 1}
                cells={[p.name, <Qty key="q" value={qty[p.name]} unit={`${p.unit} × ₹${p.rate}`} step={p.unit === "kg" ? 1 : 5} onChange={(n) => setQty({ ...qty, [p.name]: n })} />, rupees(p.rate * qty[p.name])]}
              />
            ))}
          </div>
        </FlowCard>
        <ReviewCard
          items={[
            ["Subtotal", rupees(total)],
            ["Tax", "Included"],
            ["Bill total", rupees(total)],
          ]}
          note={`Bill is saved as ${status} and added to ${customer}'s account.`}
        />
      </Workspace>
      {dialog}
    </FlowPage>
  );
}

export default function Page() {
  return (
    <Suspense>
      <NewBill />
    </Suspense>
  );
}
