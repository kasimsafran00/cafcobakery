"use client";

import { notFound, useParams } from "next/navigation";
import { DetailCard, FlowButton, FlowPage, OverviewCard, Workspace } from "@/components/app/flow";
import { customerDetail, rupees, slug } from "@/lib/demo/flows";

/** Customer detail (Figma 1220:5522). */
export default function CustomerDetail() {
  const { id } = useParams<{ id: string }>();
  const c = customerDetail(id);
  if (!c) notFound();
  const q = encodeURIComponent(c.name);

  return (
    <FlowPage
      title="Customer detail"
      sub="Account, orders and payments"
      search="Search customer, phone, area..."
      back="/customers"
      backLabel="Back to list"
      footer={
        <>
          <FlowButton href={`/collections/record?customer=${q}&from=/customers/${slug(c.name)}`}>Record payment</FlowButton>
          <FlowButton primary href={`/sales/new?customer=${q}`}>
            New bill
          </FlowButton>
        </>
      }
    >
      <Workspace>
        <DetailCard
          title={c.name}
          section="Customer information"
          details={[
            ["Type", `${c.type} · ${c.area}`],
            ["Phone", c.phone],
            ["Delivery", c.delivery.replace("Delivery ", "")],
            ["Credit limit", rupees(c.creditLimit)],
          ]}
          table={{ title: "Recent bills", head: ["Bill", "Date", "Status", "Amount"], rows: c.bills.map((b) => [b.no, b.date, b.status, rupees(b.amount)]) }}
          totals={[
            { label: "Orders this month", value: String(c.orders) },
            { label: "Balance due", value: rupees(c.balance), big: true },
          ]}
        />
        <OverviewCard status={c.status} label="Balance due" value={rupees(c.balance)} />
      </Workspace>
    </FlowPage>
  );
}
