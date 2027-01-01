"use client";

import Link from "next/link";
import { useState } from "react";
import { Btn, Card, CardHead, Faces, More, Person, Screen, Split, Stat, Status, Tabs, TextLink, Who, muted, useToast } from "@/components/app/kit";
import { cn } from "@/components/ui/cn";
import { LEAVE, STAFF, slug, staffBy } from "@/lib/demo/app";

const TABS = ["All", "Drivers", "Stock", "Billing"] as const;
/** Start and end hour of each shift on the 5 AM to 5 PM line. */
const SHIFTS = [
  { name: "Stock", who: "Faisal, Joseph", from: 5, to: 13, dark: true },
  { name: "Vans", who: "Arun, Ravi", from: 6, to: 14 },
  { name: "Bike", who: "Sajid", from: 7, to: 15 },
  { name: "Billing", who: "Nikhil", from: 8, to: 17, dark: true },
];

/** Staff (Figma 1547:7457). */
export default function StaffPage() {
  const say = useToast();
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  const [q, setQ] = useState("");
  const [reply, setReply] = useState<Record<string, "yes" | "no">>({});
  const team = STAFF.filter((s) => (tab === "All" || s.job === tab) && `${s.name} ${s.role} ${s.phone}`.toLowerCase().includes(q.trim().toLowerCase()));
  const answer = (name: string, a: "yes" | "no") => {
    setReply({ ...reply, [name]: a });
    say(a === "yes" ? `Leave given to ${name}` : `${name} will be told no`);
  };

  return (
    <Screen title="Staff" sub="6 people are working now, 2 are on leave" search="Search staff" onSearch={setQ} action={<Btn icon="plus" href="/staff/new">Add staff</Btn>}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:h-[130px] lg:shrink-0 lg:grid-cols-4">
        <Stat label="Team" value="8" note="1 joined in November" visual={<Faces ids={["arun", "faisal"]} more="+6" />} />
        <Stat label="Working now" value="6" note="3 drivers, 3 in the shop" />
        <Stat label="On leave" value="2" note="Back on 26 Dec" />
        <Stat dark label="Salary this month" value="₹1,84,000" note="Pay on 1 Jan" />
      </div>
      <Split>
        <div className="flex min-w-0 flex-col gap-4 lg:min-h-0">
          <Card className="flex-1 lg:min-h-0">
            <CardHead title="Your team" right={<Tabs label="Team" items={TABS} value={tab} onChange={setTab} />} />
            <div className="ui-scroll -mr-3 mt-3 grid flex-1 auto-rows-[minmax(164px,1fr)] grid-cols-2 gap-3 pr-3 sm:grid-cols-4">
              {team.map((s) => (
                <Link key={s.name} href={`/staff/${slug(s.name)}`} className="ui-tile flex max-h-[210px] flex-col items-center justify-center p-3 text-center">
                  <Person id={s.photo} name={s.name} size={64} ring={s.leave ? "grey" : "yellow"} />
                  <b className="mt-3 text-[16px]">{s.name}</b><span className={`text-[14px] ${muted}`}>{s.role}</span><span className="text-[14px]">{s.leave ?? s.shift}</span>
                </Link>
              ))}
              {!team.length && <p className="col-span-full py-10 text-center text-[16px] text-[#62656b]">Nobody matches.</p>}
            </div>
          </Card>
          <Card className="shrink-0">
            <CardHead title="Today's shifts" />
            <div className="mt-3 overflow-x-auto">
              <div className="relative min-w-[560px] pl-[76px]">
                <div className="mb-2 flex justify-between text-[14px] text-[#62656b]">{["5 AM", "7 AM", "9 AM", "11 AM", "1 PM", "3 PM", "5 PM"].map((h) => <span key={h} className="w-0 whitespace-nowrap [&:last-child]:-translate-x-8 [&:not(:first-child):not(:last-child)]:-translate-x-3">{h}</span>)}</div>
                <div className="absolute top-7 right-0 bottom-0 left-[76px] flex justify-between" aria-hidden>{Array.from({ length: 7 }, (_, i) => <i key={i} className="w-px bg-[#ece9e2]" />)}</div>
                {SHIFTS.map((s) => (
                  <div key={s.name} className="relative mb-2.5 h-[34px]">
                    <span className="absolute top-1/2 -left-[76px] -translate-y-1/2 text-[15px] font-bold">{s.name}</span>
                    <span className={cn("fx-bar absolute inset-y-0 flex items-center rounded-[11px] px-3.5 text-[15px] font-semibold", s.dark ? "bg-[#26282c] text-white" : "bg-[#f8db8c]")} style={{ left: `${((s.from - 5) / 12) * 100}%`, width: `${((s.to - s.from) / 12) * 100}%` }}>{s.who}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
        <div className="flex min-w-0 flex-col gap-4 lg:min-h-0">
          <Card tone="yellow" className="shrink-0 lg:h-[290px]">
            <CardHead title="Leave requests" />
            <ul className="flex flex-1 flex-col divide-y divide-[#f8db8c]">
              {LEAVE.map((l) => (
                <li key={l.name} className="flex flex-1 flex-col justify-center gap-3 py-3">
                  <Who pic={<Person id={staffBy(l.name)?.photo} name={l.name} size={42} />} title={l.name} sub={l.note} />
                  {reply[l.name] ? <Status tone={reply[l.name] === "yes" ? "green" : "red"}>{reply[l.name] === "yes" ? "You said yes" : "You said no"}</Status> : <span className="flex gap-6"><TextLink onClick={() => answer(l.name, "yes")} aria-label={`Say yes to ${l.name}`}>Say yes</TextLink><TextLink onClick={() => answer(l.name, "no")} aria-label={`Say no to ${l.name}`}>Say no</TextLink></span>}
                </li>
              ))}
            </ul>
          </Card>
          <Card tone="dark" className="ui-scroll flex-1">
            <CardHead title="Days worked" sub="This week" right={<More href="/staff/attendance" />} />
            <div className="mt-4 mb-2 grid grid-cols-[minmax(0,1fr)_repeat(4,30px)] gap-x-2.5 text-center text-[14px] text-[#b4b6ba]"><span />{["M", "T", "W", "T"].map((d, i) => <span key={i}>{d}</span>)}</div>
            <div className="flex flex-1 flex-col justify-between gap-1.5">
              {STAFF.map((s) => (
                <div key={s.name} className="grid grid-cols-[minmax(0,1fr)_repeat(4,30px)] items-center gap-x-2.5 text-[15px] font-semibold"><span className="truncate">{s.short}</span>{[...s.week.slice(0, 4)].map((d, i) => <i key={i} title={d === "W" ? "Worked" : "Off"} className={cn("h-[20px] rounded-[6px]", d === "W" ? "bg-[#f9dc8e]" : "border-[1.5px] border-[#4a4d54]")} />)}</div>
              ))}
            </div>
            <div className="mt-4 flex gap-5 text-[14px] text-[#b4b6ba]"><span className="flex items-center gap-2"><i className="h-3 w-4 rounded-[4px] bg-[#f9dc8e]" />Worked</span><span className="flex items-center gap-2"><i className="h-3 w-4 rounded-[4px] border-[1.5px] border-[#4a4d54]" />Off</span></div>
          </Card>
        </div>
      </Split>
    </Screen>
  );
}
