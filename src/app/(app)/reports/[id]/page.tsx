"use client";

import { notFound, useParams } from "next/navigation";
import { useState } from "react";
import { FlowButton, FlowCard, FlowPage, Workspace } from "@/components/app/flow";
import { ExportDialog } from "@/components/app/dialogs";
import { REPORT_DETAILS } from "@/lib/demo/flows";

/** Report detail (Figma 1220:4892). */
export default function ReportDetail() {
  const { id } = useParams<{ id: string }>();
  const r = REPORT_DETAILS[id];
  const [exp, setExp] = useState(false);
  if (!r) notFound();

  return (
    <FlowPage
      title="Report detail"
      sub="Monthly breakdown with downloads"
      search="Search reports..."
      back="/reports"
      footer={
        <FlowButton primary onClick={() => setExp(true)}>
          Prepare PDF
        </FlowButton>
      }
    >
      <Workspace full>
        <FlowCard>
          <h2 className="text-[32px] font-bold text-[#202326]">{r.title}</h2>
          <p className="-mt-2 text-[12px] text-[#4a4f57]">Jun – Nov 2026 • business performance</p>
          <p className="text-[32px] font-bold text-[#202326] tabular-nums">{r.value}</p>
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {r.lines.map(([k, v]) => (
              <div key={k} className="rounded-[10px] bg-[#f7f7fa] px-4 py-3">
                <dt className="text-[12px] text-[#4a4f57]">{k}</dt>
                <dd className="mt-1 text-[16px] font-bold text-[#202326]">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="text-[12px] text-[#4a4f57]">{r.note}</p>
        </FlowCard>
      </Workspace>
      <ExportDialog open={exp} onClose={() => setExp(false)} what={`the ${r.title.toLowerCase()} report`} format="PDF" />
    </FlowPage>
  );
}
