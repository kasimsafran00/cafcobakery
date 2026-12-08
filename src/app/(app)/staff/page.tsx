"use client";

import { slug } from "@/lib/demo/flows";

import { useRouter } from "next/navigation";

import { useMemo, useState } from "react";
import {
  Avatar,
  Body,
  Button,
  Card,
  CardHeader,
  Chip,
  Kpi,
  Kpis,
  Main,
  Page,
  PageHeader,
  Row,
  Side,
  Spacer,
  Table,
  Tabs,
  TextLink,
  Toolbar,
  initialsOf,
  useToast,
} from "@/components/app/kit";
import { cn } from "@/components/ui/cn";
import { LEAVE_REQUESTS, SHIFTS, STAFF, type StaffGroup } from "@/lib/demo/screens";

type Filter = "all" | StaffGroup;
const DOT = { p: "bg-[#2fb36b]", a: "bg-[#e5484d]", n: "bg-[#e6e6e6]" } as const;

export default function StaffPage() {
  const router = useRouter();
  const say = useToast();
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const [decided, setDecided] = useState<Record<string, "approved" | "declined">>({});

  const rows = useMemo(() => {
    const n = q.trim().toLowerCase();
    return STAFF.filter((s) => (filter === "all" || s.group === filter) && (!n || `${s.name} ${s.role}`.toLowerCase().includes(n)));
  }, [filter, q]);
  const count = (g: StaffGroup) => STAFF.filter((s) => s.group === g).length;
  const waiting = LEAVE_REQUESTS.filter((l) => !decided[l.name]).length;

  return (
    <Page>
      <PageHeader title="Staff" sub="8 people · 6 on shift now" search="Search name, role, phone..." onSearch={setQ} />
      <Main>
        <Toolbar>
          <Tabs
            label="Team"
            value={filter}
            onChange={setFilter}
            items={[
              { id: "all", label: "All", count: STAFF.length },
              { id: "Bakers", label: "Bakers", count: count("Bakers") },
              { id: "Delivery", label: "Delivery", count: count("Delivery") },
              { id: "Counter", label: "Counter", count: count("Counter") },
            ]}
          />
          <Spacer />
          <Button icon="calendar" href="/staff/attendance">
            Attendance
          </Button>
          <Button icon="plus" variant="primary" href="/staff/new">
            Add staff
          </Button>
        </Toolbar>

        <Kpis>
          <Kpi label="Team size" value="8" chip="+1" sub="joined in November" />
          <Kpi label="On shift now" value="6" sub="2 bakers · 3 drivers · 1 counter" />
          <Kpi label="On leave" value="2" sub="back on 8 Dec" />
          <Kpi label="Payroll this month" value="₹1,84,000" sub="paid on 1 Jan" />
        </Kpis>

        <Body>
          <Card>
            <CardHeader title="Team" sub="Attendance for this week" action={<TextLink onClick={() => say("Attendance downloaded")}>Download</TextLink>} />
            <Table
              cols="minmax(0,1fr) 136px 130px 100px"
              head={[{ label: "Name" }, { label: "Shift" }, { label: "This week" }, { label: "Status", align: "right" }]}
            >
              {rows.map((s, i) => (
                <Row key={s.name} last={i === rows.length - 1} onClick={() => router.push(`/staff/${slug(s.name)}`)} className="py-[9px]">
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Avatar text={initialsOf(s.name)} size={30} />
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="truncate font-semibold text-[#171a1f]">{s.name}</span>
                      <span className="text-[11.5px] text-[#6b707a]">{s.role}</span>
                    </span>
                  </span>
                  <span>{s.shift}</span>
                  <span className="flex gap-1" aria-label={`${s.week.filter((d) => d === "p").length} days present`}>
                    {s.week.map((d, j) => (
                      <i key={j} className={cn("size-[11px] rounded-[3px]", DOT[d])} />
                    ))}
                  </span>
                  <span className="justify-self-end">
                    <Chip tone={s.status === "ON SHIFT" ? "green" : "gray"}>{s.status}</Chip>
                  </span>
                </Row>
              ))}
            </Table>
            <div className="flex gap-5 px-1 pt-1 text-[11.5px] font-medium text-[#6b707a]">
              <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-[3px] bg-[#2fb36b]" />Present</span>
              <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-[3px] bg-[#e5484d]" />Absent</span>
              <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-[3px] bg-[#e6e6e6]" />Not yet</span>
            </div>
          </Card>

          <Side>
            <Card tone="cream" className="gap-3.5">
              <CardHeader title="Today’s shifts" />
              <ul className="flex flex-col gap-3.5">
                {SHIFTS.map((s) => (
                  <li key={s.name} className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-2.5 text-[13px]">
                      <span className="w-9 shrink-0 text-[11px] font-semibold text-[#171a1f]">{s.at}</span>
                      <span className="font-semibold text-[#171a1f]">{s.name}</span>
                      <span className="ml-auto truncate text-[11.5px] font-medium text-[#6b707a]">{s.who}</span>
                    </div>
                    <div className="relative h-1.5 rounded-full bg-[#efe3c2]">
                      <div className="absolute inset-y-0 rounded-full bg-[#fac02e]" style={{ left: `${s.from * 100}%`, right: `${(1 - s.to) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="lg:flex-1">
              <CardHeader title="Leave requests" sub={waiting ? `${waiting} waiting` : "All answered"} />
              <ul className="flex flex-col gap-3">
                {LEAVE_REQUESTS.map((l) => (
                  <li key={l.name} className="flex flex-col gap-2.5">
                    <div className="flex items-center gap-2.5">
                      <Avatar text={initialsOf(l.name)} size={32} />
                      <span className="flex flex-col gap-0.5">
                        <span className="text-[13.5px] font-semibold text-[#171a1f]">{l.name}</span>
                        <span className="text-[11.5px] font-medium text-[#6b707a]">{l.note}</span>
                      </span>
                    </div>
                    {decided[l.name] ? (
                      <p className={cn("rounded-[8px] py-1.5 text-center text-[12px] font-semibold", decided[l.name] === "approved" ? "bg-[#e7f6ee] text-[#1a8547]" : "bg-[#f0f0f0] text-[#5d6168]")}>
                        {decided[l.name] === "approved" ? "Approved" : "Declined"}
                      </p>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        <button type="button" onClick={() => decide(l.name, "declined")} className="rounded-[8px] border border-[#cfcfcf] bg-white py-1.5 text-[12px] font-semibold text-[#171a1f] hover:bg-[#f7f7fa]">
                          Decline
                        </button>
                        <button type="button" onClick={() => decide(l.name, "approved")} className="rounded-[8px] bg-[#fac02e] py-1.5 text-[12px] font-semibold text-[#171a1f] hover:brightness-[1.03]">
                          Approve
                        </button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </Card>
          </Side>
        </Body>
      </Main>
    </Page>
  );

  function decide(name: string, d: "approved" | "declined") {
    setDecided((x) => ({ ...x, [name]: d }));
    say(`Leave for ${name} ${d}`);
  }
}
