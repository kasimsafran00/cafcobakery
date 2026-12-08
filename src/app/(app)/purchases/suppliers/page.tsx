"use client";

import Link from "next/link";
import { FlowButton, FlowCard, FlowPage, Workspace } from "@/components/app/flow";
import { SUPPLIERS, rupees, slug } from "@/lib/demo/flows";

/** Suppliers (Figma 1220:3947). */
export default function Suppliers() {
  return (
    <FlowPage
      title="Suppliers"
      sub="Everyone you buy ingredients and packaging from"
      search="Search PO no, supplier, item..."
      back="/purchases"
      footer={
        <FlowButton primary href="/purchases/new">
          New purchase order
        </FlowButton>
      }
    >
      <Workspace full>
        <FlowCard title="Supplier directory">
          <div>
            {SUPPLIERS.map((s, i) => (
              <Link
                key={s.name}
                href={`/purchases/suppliers/${slug(s.name)}`}
                className={`-mx-3 grid grid-cols-3 items-center gap-4 rounded-[10px] px-3 py-5 text-[14px] text-[#202326] hover:bg-[#fffcf2] ${i < SUPPLIERS.length - 1 ? "border-b border-[#f0ede6]" : ""}`}
              >
                <span className="font-bold">{s.name}</span>
                <span>{s.note}</span>
                <span className="font-bold tabular-nums">{rupees(s.due)}</span>
              </Link>
            ))}
          </div>
        </FlowCard>
      </Workspace>
    </FlowPage>
  );
}
