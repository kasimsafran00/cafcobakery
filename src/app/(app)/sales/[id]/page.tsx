"use client";

import { notFound, useParams } from "next/navigation";
import { useState } from "react";
import { DetailCard, FlowButton, FlowPage, OverviewCard, Workspace } from "@/components/app/flow";
import { ExportDialog } from "@/components/app/dialogs";
import { billDetail, rupees, slug } from "@/lib/demo/flows";

/** Bill detail (Figma 1220:5312). */
export default function BillDetail() {
  const { id } = useParams<{ id: string }>();
  const b = billDetail(id);
  const [exp, setExp] = useState(false);
  if (!b) notFound();
  const day = b.date.split(",")[0];

  return (
    <FlowPage
      title="Bill detail"
      sub={`Invoice sent to ${b.customer} on ${day}`}
      search="Search bill no, customer, product..."
      back="/sales"
      backLabel="Back to list"
      footer={
        <>
          <FlowButton onClick={() => setExp(true)}>Export bill</FlowButton>
          <FlowButton primary href={`/collections/record?customer=${encodeURIComponent(b.customer)}&from=/sales/${slug(b.no)}`}>
            Record payment
          </FlowButton>
        </>
      }
    >
      <Workspace>
        <DetailCard
          title={b.no}
          section="Bill information"
          details={[
            ["Customer", b.customer],
            ["Billed on", b.date.replace(",", " 2026,")],
            ["Payment terms", b.terms],
            ["Delivered by", b.by],
          ]}
          table={{
            title: "Items",
            head: ["Item", "Qty", "Rate", "Amount"],
            rows: b.lines.map((l) => [l.item, l.qty, rupees(l.rate), rupees(l.amount)]),
            more: b.moreCount > 0 ? [`+ ${b.moreCount} more items`, "", "", rupees(b.moreAmount)] : undefined,
          }}
          totals={[
            { label: "GST 5% (included)", value: rupees(b.gst) },
            { label: "Bill total", value: rupees(b.amount), big: true },
          ]}
        />
        <OverviewCard status={b.status} label="Amount" value={rupees(b.amount)} />
      </Workspace>
      <ExportDialog open={exp} onClose={() => setExp(false)} what={`bill ${b.no}`} />
    </FlowPage>
  );
}
