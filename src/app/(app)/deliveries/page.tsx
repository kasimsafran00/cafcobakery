"use client";

import { useState } from "react";
import { TimeDialog } from "@/components/app/dialogs";
import { Bar, Btn, Card, CardHead, More, Person, Screen, Split, Status, Table, Tabs, TextLink, Who, muted, usePager, useToast } from "@/components/app/kit";
import { RouteMap } from "@/components/app/RouteMap";
import { STOPS, findShop, staffBy, stopTone } from "@/lib/demo/app";

const Y = "#fac02e", K = "#26282c", B = "#c98a12";
const ON_ROAD = [
  { name: "Arun", sub: "Van, next stop 11:30", done: 4, all: 5, cash: "₹4,200", color: Y },
  { name: "Ravi", sub: "Van, next stop 12:15", done: 3, all: 4, cash: "₹2,800", color: "#fff" },
  { name: "Sajid", sub: "Bike, next stop 12:30", done: 2, all: 3, cash: "₹1,500", color: B },
];

/** Deliveries (Figma 1546:8197). */
export default function Deliveries() {
  const say = useToast();
  const [tab, setTab] = useState<"All" | "To do" | "Done">("All");
  const [q, setQ] = useState("");
  const [time, setTime] = useState(false);
  const [help, setHelp] = useState({ beach: "", noor: false });
  const list = usePager(STOPS.filter((s) => (tab === "All" || (tab === "Done") === (s.status === "Done")) && `${s.shop} ${s.driver} ${s.area}`.toLowerCase().includes(q.trim().toLowerCase())), 7, "stops");

  return (
    <Screen title="Deliveries" sub="12 stops today, 9 are done" search="Search shops or drivers" onSearch={(v) => { setQ(v); list.reset(); }} action={<Btn icon="plus" href="/deliveries/new">Add delivery</Btn>}>
      <Split className="lg:h-[340px] lg:flex-none">
        <Card className="overflow-hidden p-0! max-lg:h-[260px]" label="Map">
          <RouteMap
            label="Map of today's three routes from CAFCO"
            routes={[
              { x: 430, y: 62, color: Y, d: "M0 114C50 114 70 58 130 54C190 50 210 8 290 0" },
              { x: 190, y: 176, color: K, d: "M240 0C210 34 230 86 170 100C110 114 70 86 0 94" },
              { x: 430, y: 176, color: B, d: "M0 0C70 20 90 74 160 78C220 82 260 62 322 86" },
            ]}
            dots={[
              { x: 500, y: 139, color: Y }, { x: 560, y: 116, color: Y }, { x: 616, y: 98, color: Y }, { x: 720, y: 62, color: Y, todo: true },
              { x: 411, y: 220, color: K }, { x: 360, y: 276, color: K }, { x: 190, y: 270, color: K, todo: true },
              { x: 500, y: 206, color: B }, { x: 752, y: 262, color: B, todo: true },
            ]}
            pins={[{ x: 430, y: 176, name: "CAFCO", dark: true }, { x: 652, y: 72, name: "Arun", photo: "arun" }, { x: 262, y: 270, name: "Ravi", photo: "ravi" }, { x: 636, y: 253, name: "Sajid", photo: "sajid" }]}
          />
          <div className="absolute top-3.5 left-3.5 rounded-[18px] bg-white p-[12px_18px] shadow-[0_6px_16px_#3d2b0f1f]"><h2 className="text-[19px] leading-7 font-bold">Today&apos;s routes</h2><p className={`text-[14px] ${muted}`}>3 drivers on the road</p></div>
          <Btn href="/deliveries/plan" className="absolute bottom-4 left-4">Plan tomorrow</Btn>
        </Card>
        <Card tone="dark" className="justify-between gap-3">
          <CardHead title="Drivers" right={<More href="/staff" />} />
          {ON_ROAD.map((d) => <div key={d.name}><Who className="mb-3" pic={<Person id={staffBy(d.name)?.photo} name={d.name} size={44} />} title={d.name} sub={d.sub} right={<b className="text-[16px]">{d.done} of {d.all}</b>} /><Bar value={(d.done / d.all) * 100} color={d.color} track="#34363b" /></div>)}
        </Card>
      </Split>
      <Split>
        <Card className="lg:min-h-0">
          <CardHead title="Stops today" right={<Tabs label="Stops" items={["All", "To do", "Done"] as const} value={tab} onChange={(t) => { setTab(t); list.reset(); }} />} />
          <Table
            cols="minmax(0,1fr) 70px 90px 56px 110px"
            head={["Shop", "Driver", "Time", "Items", "Status"]}
            empty="No stops match."
            rows={list.rows.map((s) => ({ key: s.id, href: `/deliveries/${s.id}`, cells: [<Who key="s" pic={<Person id={findShop(s.shop)?.photo} name={s.shop} size={36} />} title={s.shop} sub={s.area} />, s.driver, s.id === "beach-cafe" && help.beach ? help.beach.split(", ").pop() : s.time, s.items, <Status key="t" tone={stopTone(s.status)}>{s.status}</Status>] }))}
          />
          {list.foot}
        </Card>
        <div className="flex min-w-0 flex-col gap-4 lg:min-h-0">
          <Card className="shrink-0 gap-3">
            <CardHead title="Cash from drivers" right={<More href="/collections/history" />} />
            <p className="text-[38px] leading-11 font-black tracking-[-0.02em]">₹8,500</p>
            <div className="flex justify-between gap-2">{ON_ROAD.map((d) => <span key={d.name} className="flex items-center gap-2 text-[15px] font-bold"><Person id={staffBy(d.name)?.photo} name={d.name} size={30} />{d.cash}</span>)}</div>
          </Card>
          <Card tone="yellow" className="ui-scroll flex-1 gap-3">
            <CardHead title="Needs your help" />
            <div className="flex flex-1 flex-col divide-y divide-[#f8db8c]">
              <div className="flex flex-1 flex-col justify-center gap-1 py-2">
                <p className="text-[16px] font-bold">{help.beach ? `Beach Cafe moved to ${help.beach}` : "Beach Cafe wants it at 12:30"}</p>
                <p className={`text-[14px] ${muted}`}>{help.beach ? "Arun knows about it" : "Arun is 10 minutes away"}</p>
                {!help.beach && <span><TextLink onClick={() => setTime(true)}>Change time</TextLink></span>}
              </div>
              <div className="flex flex-1 flex-col justify-center gap-1 py-2">
                <p className="text-[16px] font-bold">Al Noor Stores was closed</p>
                <p className={`text-[14px] ${muted}`}>{help.noor ? "Ravi takes it tomorrow" : "Ravi went at 9:20 AM"}</p>
                {!help.noor && <span><TextLink onClick={() => { setHelp({ ...help, noor: true }); say("Al Noor Stores is planned for tomorrow"); }}>Send tomorrow</TextLink></span>}
              </div>
            </div>
          </Card>
        </div>
      </Split>
      <TimeDialog open={time} onClose={() => setTime(false)} shop="Beach Cafe" onPick={(t) => { setHelp({ ...help, beach: t }); say(`Beach Cafe moved to ${t}`); }} />
    </Screen>
  );
}
