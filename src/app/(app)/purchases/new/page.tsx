"use client";

import { useState } from "react";
import { Field, FieldRow, FlowButton, FlowCard, FlowPage, Line, Qty, ReviewCard, Select, TextInput, Workspace, useDone } from "@/components/app/flow";
import { SUPPLIERS, rupees } from "@/lib/demo/flows";

const CATALOGUE: Record<string, { item: string; unit: string; rate: number }> = {
  "Malabar Mills": { item: "All-purpose flour", unit: "bags", rate: 1150 },
  "Kerala Sugars": { item: "Caster sugar", unit: "bags", rate: 1900 },
  "Milma Dairy": { item: "Butter blocks", unit: "blocks", rate: 2250 },
  "Bake Supplies Co.": { item: "Instant dry yeast", unit: "packs", rate: 240 },
  PackRight: { item: "Cake boxes", unit: "pcs", rate: 18 },
};

/** New purchase order (Figma 1220:3842). */
export default function NewPurchaseOrder() {
  const [supplier, setSupplier] = useState("Malabar Mills");
  const [date, setDate] = useState("2026-12-10");
  const [terms, setTerms] = useState("15 days credit");
  const [place, setPlace] = useState("CAFCO Bakery • Mavoor Road");
  const [qty, setQty] = useState(8);
  const c = CATALOGUE[supplier];
  const total = qty * c.rate;
  const { finish, dialog } = useDone("/purchases");

  return (
    <FlowPage
      title="New purchase order"
      sub="Order stock from a supplier"
      search="Search PO no, supplier, item..."
      back="/purchases"
      onSubmit={() => finish("Order sent", `${qty} ${c.unit} of ${c.item.toLowerCase()} ordered from ${supplier} for ${rupees(total)}.`)}
      footer={
        <>
          <FlowButton href="/purchases">Cancel</FlowButton>
          <FlowButton primary type="submit">
            Send order
          </FlowButton>
        </>
      }
    >
      <Workspace>
        <FlowCard title="Supplier & order">
          <FieldRow>
            <Field label="Supplier">
              <Select
                value={supplier}
                onChange={(v) => {
                  setSupplier(v);
                  setQty(v === "PackRight" ? 100 : 8);
                }}
                options={SUPPLIERS.map((s) => s.name)}
              />
            </Field>
            <Field label="Expected delivery">
              <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </Field>
          </FieldRow>
          <FieldRow>
            <Field label="Payment terms">
              <Select value={terms} onChange={setTerms} options={["15 days credit", "7 days credit", "Pay on delivery"]} />
            </Field>
            <Field label="Delivery location">
              <Select value={place} onChange={setPlace} options={["CAFCO Bakery • Mavoor Road", "Store room • Feroke"]} />
            </Field>
          </FieldRow>
          <h2 className="text-[16px] font-bold text-[#202326]">Order items</h2>
          <Line last cells={[c.item, <Qty key="q" value={qty} unit={`${c.unit} × ${rupees(c.rate)}`} step={c.unit === "pcs" ? 50 : 1} onChange={setQty} />, rupees(total)]} />
        </FlowCard>
        <ReviewCard
          items={[
            ["Order subtotal", rupees(total)],
            ["Delivery", "Included"],
            ["Order total", rupees(total)],
          ]}
          note="Review quantities and expected delivery before sending the order."
        />
      </Workspace>
      {dialog}
    </FlowPage>
  );
}
