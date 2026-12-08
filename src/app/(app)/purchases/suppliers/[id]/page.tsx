"use client";

import { notFound, useParams } from "next/navigation";
import { DetailCard, FlowButton, FlowPage, OverviewCard, Workspace } from "@/components/app/flow";
import { rupees, supplierDetail } from "@/lib/demo/flows";

/** Supplier detail (Figma 1220:5837). */
export default function SupplierDetail() {
  const { id } = useParams<{ id: string }>();
  const s = supplierDetail(id);
  if (!s) notFound();
  const next = s.due > 0 ? `${rupees(s.due)} by ${s.note.replace("Due ", "")}` : "Nothing due";

  return (
    <FlowPage
      title="Supplier detail"
      sub="Orders and payments with this supplier"
      search="Search PO no, supplier, item..."
      back="/purchases/suppliers"
      backLabel="Back to list"
      footer={
        <>
          {s.due > 0 && <FlowButton href={`/purchases/pay?supplier=${encodeURIComponent(s.name)}`}>Record payment</FlowButton>}
          <FlowButton primary href="/purchases/new">
            New order
          </FlowButton>
        </>
      }
    >
      <Workspace>
        <DetailCard
          title={s.name}
          section="Supplier information"
          details={[
            ["Supplies", s.supplies],
            ["Phone", s.phone],
            ["Credit terms", s.terms],
            ["Next payment", s.note.startsWith("Due") ? next : s.note],
          ]}
          table={{ title: "Recent orders", head: ["Order", "Date", "Status", "Amount"], rows: s.rows.map((r) => [r.no, r.date, r.status, rupees(r.amount)]) }}
          totals={[{ label: "Balance due", value: rupees(s.due), big: true }]}
        />
        <OverviewCard status={s.due > 0 ? s.note : "Settled"} label="Balance due" value={rupees(s.due)} />
      </Workspace>
    </FlowPage>
  );
}
