"use client";

import { notFound, useParams } from "next/navigation";
import { useState } from "react";
import { DetailCard, FlowButton, FlowPage, OverviewCard, Workspace } from "@/components/app/flow";
import { useToast } from "@/components/app/kit";
import { deliveryDetail, rupees } from "@/lib/demo/flows";

/** Delivery detail (Figma 1220:5627). */
export default function DeliveryDetail() {
  const { id } = useParams<{ id: string }>();
  const d = deliveryDetail(id);
  const say = useToast();
  const [done, setDone] = useState(false);
  if (!d) notFound();
  const status = done ? "DELIVERED" : d.status;

  return (
    <FlowPage
      title="Delivery detail"
      sub="Today's drop and proof of delivery"
      search="Search customer, driver, route..."
      back="/deliveries"
      backLabel="Back to list"
      footer={
        status === "DELIVERED" ? undefined : (
          <>
            <FlowButton
              onClick={() => {
                setDone(true);
                say(`${d.customer} marked delivered`);
              }}
            >
              Mark delivered
            </FlowButton>
            <FlowButton primary href={`/deliveries/new?reschedule=1&customer=${encodeURIComponent(d.customer)}&from=/deliveries/${d.stop}`}>
              Reschedule
            </FlowButton>
          </>
        )
      }
    >
      <Workspace>
        <DetailCard
          title={d.customer}
          section="Delivery information"
          details={[
            ["Stop", `${d.stop} · ${d.area}`],
            ["Driver", `${d.driver} · ${d.vehicle}`],
            ["Window", d.window.replace("–", " – ")],
            ["Contact", d.contact],
          ]}
          table={{ title: "Load", head: ["Item", "Qty", "Rate", "Amount"], rows: d.lines.map((l) => [l.item, l.qty, l.rate ? rupees(l.rate) : "—", rupees(l.amount)]) }}
          totals={[{ label: "Drop total", value: rupees(d.total), big: true }]}
        />
        <OverviewCard status={status} label="Amount" value={rupees(d.total)} />
      </Workspace>
    </FlowPage>
  );
}
