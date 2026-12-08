"use client";

import { notFound, useParams } from "next/navigation";
import { useState } from "react";
import { DetailCard, FlowButton, FlowPage, OverviewCard, Workspace } from "@/components/app/flow";
import { useToast } from "@/components/app/kit";
import { poDetail, rupees } from "@/lib/demo/flows";

/** Purchase order detail (Figma 1220:5417). */
export default function PurchaseOrderDetail() {
  const { id } = useParams<{ id: string }>();
  const p = poDetail(id);
  const say = useToast();
  const [received, setReceived] = useState(false);
  if (!p) notFound();
  const status = received ? "RECEIVED" : p.status;

  return (
    <FlowPage
      title="Purchase order detail"
      sub={`Order placed with ${p.supplier}`}
      search="Search PO no, supplier, item..."
      back="/purchases"
      backLabel="Back to list"
      footer={
        <>
          {status !== "RECEIVED" && status !== "DRAFT" && (
            <FlowButton
              onClick={() => {
                setReceived(true);
                say(`${p.no} received · stock updated`);
              }}
            >
              Record receipt
            </FlowButton>
          )}
          <FlowButton primary href="/purchases/new">
            New order
          </FlowButton>
        </>
      }
    >
      <Workspace>
        <DetailCard
          title={p.no}
          section="Order information"
          details={[
            ["Supplier", p.supplier],
            ["Ordered on", p.ordered],
            [status === "RECEIVED" ? "Received" : "Expected", p.expected],
            ["Payment terms", p.terms],
          ]}
          table={{ title: "Items ordered", head: ["Item", "Qty", "Rate", "Amount"], rows: p.lines.map((l) => [l.item, l.qty, rupees(l.rate), rupees(l.amount)]) }}
          totals={[{ label: "Order total", value: rupees(p.amount), big: true }]}
        />
        <OverviewCard status={status} label="Order amount" value={rupees(p.amount)} />
      </Workspace>
    </FlowPage>
  );
}
