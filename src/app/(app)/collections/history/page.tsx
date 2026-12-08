"use client";

import { FlowButton, FlowCard, FlowPage, Line, Workspace } from "@/components/app/flow";
import { PAYMENT_HISTORY, rupees } from "@/lib/demo/flows";

/** Payment history (Figma 1220:4367). */
export default function PaymentHistory() {
  return (
    <FlowPage
      title="Payment history"
      sub="Every payment received, newest first"
      search="Search customer or bill no..."
      back="/collections"
      footer={
        <FlowButton primary href="/collections/record?from=/collections/history">
          Record payment
        </FlowButton>
      }
    >
      <Workspace full>
        <FlowCard title="Customer payment history">
          <div>
            <Line head cells={["Customer", "Method / date", "Received"]} />
            {PAYMENT_HISTORY.map((p, i) => (
              <Line key={p.name + p.note} last={i === PAYMENT_HISTORY.length - 1} cells={[p.name, p.note, rupees(p.amount)]} />
            ))}
          </div>
        </FlowCard>
      </Workspace>
    </FlowPage>
  );
}
