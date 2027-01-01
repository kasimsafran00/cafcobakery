"use client";

import { useState } from "react";
import { FormDialog, useDone } from "@/components/app/dialogs";
import { Btn, Card, CardHead, Foot, Person, Pick, Screen, Split, Table, TextLink, Who, muted, useToast } from "@/components/app/kit";
import { RouteMap } from "@/components/app/RouteMap";
import { DRIVERS, FREE_STOPS, staffBy } from "@/lib/demo/app";

const Y = "#fac02e", K = "#26282c", B = "#8f600a";
/** Stops, items and km each driver already has before the free stops are shared out. */
const BASE = { "Arun Kumar": [4, 238, 20], "Ravi Menon": [3, 154, 26], "Sajid P.": [3, 32, 12] } as Record<string, number[]>;
const BEST = Object.fromEntries(FREE_STOPS.map((s) => [s.shop, s.best]));

/** Plan routes (Figma 1567:8430). */
export default function PlanRoutes() {
  const say = useToast();
  const [who, setWho] = useState<Record<string, string>>(BEST);
  const [edit, setEdit] = useState<string | null>(null);
  const [pick, setPick] = useState("");
  const { finish, dialog } = useDone("/deliveries", "Back to Deliveries");

  return (
    <Screen title="Plan routes" sub="Tomorrow, Fri 25 Dec, 14 stops" back="/deliveries" onSubmit={() => finish("Drivers told", "Arun, Ravi and Sajid have tomorrow's stops on their phones.")}>
      <Split>
        <div className="flex min-w-0 flex-col gap-4 lg:min-h-0">
          <Card className="shrink-0 overflow-hidden p-0! max-lg:h-[260px] lg:h-[380px]" label="Map">
            <RouteMap
              h={380}
              scale={1.12}
              dx={-40}
              label="Map of tomorrow's three routes"
              routes={[
                { x: 400, y: 70, color: Y, d: "M0 125C70 120 100 60 170 50C240 40 280 20 330 0" },
                { x: 170, y: 195, color: K, d: "M230 0C210 55 160 105 100 95C50 87 30 105 0 125" },
                { x: 400, y: 195, color: B, d: "M0 0C80 25 120 95 200 95C260 95 300 105 340 125" },
              ]}
              dots={[
                { x: 503, y: 146, color: Y, n: 1 }, { x: 570, y: 120, color: Y, n: 2 }, { x: 655, y: 100, color: Y, n: 3 }, { x: 730, y: 70, color: Y, n: 4 },
                { x: 374, y: 245, color: K, n: 1 }, { x: 270, y: 290, color: K, n: 2 }, { x: 170, y: 320, color: K, n: 3 },
                { x: 510, y: 252, color: B, n: 1 }, { x: 600, y: 290, color: B, n: 2 }, { x: 740, y: 320, color: B, n: 3 },
              ]}
              pins={[{ x: 400, y: 195, name: "CAFCO", dark: true }]}
            />
            <div className="absolute top-3.5 left-3.5 rounded-[18px] bg-white p-[12px_18px] shadow-[0_6px_16px_#3d2b0f1f]"><h2 className="text-[19px] leading-7 font-bold">14 stops, 3 drivers</h2><p className={`text-[14px] ${muted}`}>All done by about 11:45 AM</p></div>
          </Card>
          <Card className="flex-1 lg:min-h-0">
            <CardHead title="Choose a driver for these" sub="We picked the closest driver, change it if you like" />
            <Table
              cols="minmax(0,1fr) 90px 60px 190px 70px"
              rowMax={92}
              head={["Shop", "Time", "Items", "Best driver", ""]}
              rows={FREE_STOPS.map((s) => ({ key: s.shop, cells: [<Who key="s" pic={<Person name={s.shop} size={38} />} title={s.shop} sub={s.area} />, s.time, s.items, <Who key="d" pic={<Person id={staffBy(who[s.shop])?.photo} name={who[s.shop]} size={34} />} title={who[s.shop]} />, <TextLink key="c" onClick={() => { setEdit(s.shop); setPick(who[s.shop]); }} aria-label={`Change driver for ${s.shop}`}>Change</TextLink>] }))}
            />
          </Card>
        </div>
        <Card tone="dark" className="ui-scroll">
          <CardHead title="Drivers tomorrow" />
          <div className="flex flex-1 flex-col divide-y divide-[#33363b]">
            {DRIVERS.map((d) => {
              const mine = FREE_STOPS.filter((s) => who[s.shop] === d.name);
              const [stops, items, km] = BASE[d.name];
              return (
                <div key={d.name} className="flex flex-1 flex-col justify-center gap-3 py-4">
                  <Who pic={<Person id={d.photo} name={d.name} size={48} />} title={d.name} sub={d.short === "Sajid" ? "Bike, starts at 7 AM" : "Van, starts at 6:30 AM"} />
                  <div className="flex items-baseline justify-between"><b className="text-[27px] text-[#fac02e]">{stops + mine.length} stops</b><span className={`text-[15px] ${muted}`}>{items + mine.reduce((t, s) => t + s.items, 0)} items, {km + mine.length * 4} km</span></div>
                </div>
              );
            })}
          </div>
          <div className="[&>div]:mt-0"><Foot cancel={() => { setWho(BEST); say("Planned again with the shortest routes"); }} cancelLabel="Plan again for me"><Btn tone="yellow" type="submit">Save and tell drivers</Btn></Foot></div>
        </Card>
      </Split>
      <FormDialog open={!!edit} onClose={() => setEdit(null)} width={480} title="Choose a driver" sub={`Who takes ${edit}?`} action="Save" onDone={() => { setWho({ ...who, [edit!]: pick }); setEdit(null); }}>
        <div className="flex flex-col gap-2.5">{DRIVERS.map((d) => <Pick key={d.name} on={pick === d.name} onClick={() => setPick(d.name)} title={d.name} sub={d.name === BEST[edit ?? ""] ? "Closest to this shop" : d.role} />)}</div>
      </FormDialog>
      {dialog}
    </Screen>
  );
}
