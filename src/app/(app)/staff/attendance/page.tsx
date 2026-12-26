"use client";

import { useState } from "react";
import { DownloadDialog, FormDialog } from "@/components/app/dialogs";
import { Btn, Card, CardHead, Choices, Field, Input, Person, Screen, Stat, Status, Table, Tabs, TextLink, Who, useToast } from "@/components/app/kit";
import { cn } from "@/components/ui/cn";
import { STAFF, slug, type Staff } from "@/lib/demo/app";

const DAYS: Record<string, string[]> = {
  "This week": ["Mon 21", "Tue 22", "Wed 23", "Today", "Fri 25", "Sat 26"],
  "Last week": ["Mon 14", "Tue 15", "Wed 16", "Thu 17", "Fri 18", "Sat 19"],
};
const MARK = { W: ["Worked", "bg-[#f9dc8e]"], O: ["Off", "border-[1.5px] border-[#ddd5c4]"], N: ["Not yet", "bg-[#f1efe8]"] } as const;
type Mark = keyof typeof MARK;

/** Attendance (Figma 1568:7353). */
export default function Attendance() {
  const say = useToast();
  const [tab, setTab] = useState<"This week" | "Last week">("This week");
  const [down, setDown] = useState(false);
  const [edit, setEdit] = useState<Staff | null>(null);
  const [today, setToday] = useState<Record<string, { here: boolean; at: string }>>({});
  const [form, setForm] = useState({ here: "Here", at: "" });
  const days = DAYS[tab];
  const week = (s: Staff, i: number): Mark[] => {
    if (tab === "Last week") return [...(i === 4 ? "WWWOWW" : i === 7 ? "WWWWOW" : "WWWWWW")] as Mark[];
    const w = [...s.week] as Mark[];
    if (today[s.name]) w[3] = today[s.name].here ? "W" : "O";
    return w;
  };
  const came = (s: Staff) => (today[s.name] ? (today[s.name].here ? today[s.name].at : "Not here") : s.came || "On leave");
  const here = STAFF.filter((s) => (today[s.name] ? today[s.name].here : !s.leave)).length;
  const worked = STAFF.reduce((n, s) => n + ([...s.week].slice(0, 3).filter((d) => d === "W").length), 0) + here;
  const open = (s: Staff) => {
    setForm({ here: "Here", at: today[s.name]?.at || s.came || "9:00 AM" });
    setEdit(s);
  };

  return (
    <Screen title="Attendance" sub="21 to 26 December" back="/staff" action={<Btn icon="download" onClick={() => setDown(true)}>Download</Btn>}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:h-[120px] lg:shrink-0 lg:grid-cols-4">
        <Stat dark label="Here today" value={`${here} of 8`} note={`${8 - here} are on leave`} />
        <Stat label="Came on time" value="5" note="Ravi was 10 minutes late" />
        <Stat label="Days worked" value={`${worked} of 32`} note="this week, all staff" />
        <Stat label="Extra hours" value="4" note="Faisal and Joseph" />
      </div>
      <Card className="flex-1 lg:min-h-0">
        <CardHead title={tab} right={<Tabs label="Week" items={["This week", "Last week"] as const} value={tab} onChange={setTab} />} />
        <Table
          cols={`minmax(0,1fr) repeat(6,86px) ${tab === "This week" ? "90px 80px" : ""}`}
          min={tab === "This week" ? 960 : 780}
          head={["Name", ...days, ...(tab === "This week" ? ["Came at", ""] : [])]}
          rows={STAFF.map((s, i) => ({
            key: s.name,
            href: `/staff/${slug(s.name)}`,
            cells: [
              <Who key="n" pic={<Person id={s.photo} name={s.name} size={42} />} title={s.name} sub={s.role} />,
              ...week(s, i).map((d, j) => <i key={j} role="img" aria-label={`${days[j]}: ${MARK[d][0]}`} title={MARK[d][0]} className={cn("block h-[30px] w-[62px] rounded-[10px]", MARK[d][1])} />),
              ...(tab === "This week" ? [<span key="c" className="font-semibold">{came(s)}</span>, <TextLink key="e" onClick={() => open(s)} aria-label={`${s.leave ? "Mark" : "Change"} ${s.name}`}>{s.leave && !today[s.name] ? "Mark here" : "Change"}</TextLink>] : []),
            ],
          }))}
        />
        <div className="flex gap-6 px-3 pt-4 text-[12px] text-[#62656b]">{(["W", "O", "N"] as Mark[]).map((k) => <span key={k} className="flex items-center gap-2"><i className={cn("h-3 w-5 rounded-[4px]", MARK[k][1])} />{MARK[k][0]}</span>)}</div>
      </Card>
      <FormDialog open={!!edit} onClose={() => setEdit(null)} width={480} title="Change today" sub={edit?.name} action="Save" onDone={() => { setToday({ ...today, [edit!.name]: { here: form.here === "Here", at: form.at } }); setEdit(null); say("Attendance saved"); }}>
        <Choices label="Today" options={["Here", "Not here"]} value={form.here} onChange={(v) => setForm({ ...form, here: v })} />
        {form.here === "Here" ? <Field label="Came at"><Input value={form.at} onChange={(v) => setForm({ ...form, at: v })} icon="clock" /></Field> : <Status tone="grey">Counted as a day off</Status>}
      </FormDialog>
      <DownloadDialog open={down} onClose={() => setDown(false)} what="attendance" rows={[["Name", ...days, "Came at"], ...STAFF.map((s, i) => [s.name, ...week(s, i).map((d) => MARK[d][0]), tab === "This week" ? came(s) : ""])]} />
    </Screen>
  );
}
