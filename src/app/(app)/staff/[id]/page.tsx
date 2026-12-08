"use client";

import { notFound, useParams } from "next/navigation";
import { DetailCard, FlowButton, FlowPage, OverviewCard, Workspace } from "@/components/app/flow";
import { rupees, staffDetail } from "@/lib/demo/flows";

/** Staff detail (Figma 1220:5732). */
export default function StaffDetail() {
  const { id } = useParams<{ id: string }>();
  const p = staffDetail(id);
  if (!p) notFound();

  return (
    <FlowPage
      title="Staff detail"
      sub="Shifts, attendance and pay"
      search="Search name, role, phone..."
      back="/staff"
      backLabel="Back to list"
      footer={
        <>
          <FlowButton href={`tel:${p.phone.replace(/\s/g, "")}`}>Contact staff</FlowButton>
          <FlowButton primary href="/staff/attendance">
            Attendance
          </FlowButton>
        </>
      }
    >
      <Workspace>
        <DetailCard
          title={p.name}
          section="Staff information"
          details={[
            ["Role", p.role],
            ["Shift", p.shift === "—" ? "On leave" : p.shift],
            ["Phone", p.phone],
            ["Joined", p.joined],
          ]}
          table={{ title: "This week", head: ["Day", "In", "Out", "Hours"], rows: p.rows }}
          totals={[
            { label: "Days present", value: `${p.present} of 5` },
            { label: "Hours this week", value: p.hours, big: true },
          ]}
        />
        <OverviewCard status={p.status} label="Monthly pay" value={rupees(p.pay)} />
      </Workspace>
    </FlowPage>
  );
}
