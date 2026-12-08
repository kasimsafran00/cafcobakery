"use client";

import { useState } from "react";
import { FlowButton, FlowCard, FlowPage, Workspace, useDone } from "@/components/app/flow";
import { cn } from "@/components/ui/cn";
import { STAFF } from "@/lib/demo/screens";

type Mark = "Present" | "Absent" | "Leave";

/** Attendance (Figma 1220:4682). */
export default function Attendance() {
  const [marks, setMarks] = useState<Record<string, Mark>>(Object.fromEntries(STAFF.map((p) => [p.name, p.status === "ON LEAVE" ? "Leave" : "Present"])));
  const { finish, dialog } = useDone("/staff");
  const count = (m: Mark) => Object.values(marks).filter((x) => x === m).length;

  return (
    <FlowPage
      title="Attendance"
      sub="Who's in today and who's on leave"
      search="Search name, role, phone..."
      back="/staff"
      note="8 Dec 2026 • Select attendance to update"
      onSubmit={() => finish("Attendance saved", `${count("Present")} present, ${count("Absent")} absent and ${count("Leave")} on leave today.`)}
      footer={
        <FlowButton primary type="submit">
          Save attendance
        </FlowButton>
      }
    >
      <Workspace full>
        <FlowCard title="Daily attendance">
          <div className="flex flex-col gap-3">
            {STAFF.map((p) => (
              <div key={p.name} className="grid items-center gap-3 sm:grid-cols-[1fr_1fr_auto]">
                <span className="text-[14px] font-bold text-[#202326]">{p.name}</span>
                <span className={cn("text-[14px]", marks[p.name] === "Present" ? "text-[#1a8547]" : marks[p.name] === "Absent" ? "text-[#c62828]" : "text-[#97570f]")}>{marks[p.name]}</span>
                <span className="flex gap-2" role="radiogroup" aria-label={`Attendance for ${p.name}`}>
                  {(["Present", "Absent", "Leave"] as Mark[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      role="radio"
                      aria-checked={marks[p.name] === m}
                      onClick={() => setMarks({ ...marks, [p.name]: m })}
                      className={cn(
                        "h-9 w-[116px] rounded-[8px] border text-[13px] font-semibold transition",
                        marks[p.name] === m ? "border-[#22252a] bg-[#22252a] text-white" : "border-[#d6d9de] bg-white text-[#202326] hover:bg-[#f7f7fa]",
                      )}
                    >
                      {m}
                    </button>
                  ))}
                </span>
              </div>
            ))}
          </div>
        </FlowCard>
      </Workspace>
      {dialog}
    </FlowPage>
  );
}
