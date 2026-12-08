"use client";

import Link from "next/link";

import { useMemo, useState } from "react";
import { Icon } from "@/components/app/icons";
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
  Pagination,
  Row,
  Side,
  Spacer,
  Table,
  Tabs,
  Toolbar,
  initialsOf,
  useToast,
  type Tone,
} from "@/components/app/kit";
import { cn } from "@/components/ui/cn";
import { ATTENTION, DRIVERS_ON_ROUTE, DROPS, type DropStatus } from "@/lib/demo/screens";

const PAGE = 7;
const TONE: Record<DropStatus, Tone> = { "ON ROUTE": "blue", PENDING: "amber", DELIVERED: "green" };
type Day = "today" | "tomorrow" | "week";
type Filter = "all" | "pending" | "delivered";

export default function DeliveriesPage() {
  const say = useToast();
  const [day, setDay] = useState<Day>("today");
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [done, setDone] = useState<string[]>([]);

  const rows = useMemo(() => {
    const n = q.trim().toLowerCase();
    const order = (s: DropStatus) => (s === "ON ROUTE" ? 0 : s === "PENDING" ? 1 : 2);
    return DROPS.filter(
      (d) =>
        (filter === "all" || (filter === "delivered" ? d.status === "DELIVERED" : d.status !== "DELIVERED")) &&
        (!n || `${d.customer} ${d.driver} ${d.area}`.toLowerCase().includes(n)),
    ).sort((a, b) => order(a.status) - order(b.status) || (a.status === "DELIVERED" ? b.stop - a.stop : a.stop - b.stop));
  }, [filter, q]);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const cur = Math.min(page, pages);
  const shown = rows.slice((cur - 1) * PAGE, cur * PAGE);
  const pending = DROPS.filter((d) => d.status !== "DELIVERED").length;

  return (
    <Page>
      <PageHeader title="Deliveries" sub="12 drops today on 3 routes" search="Search customer, driver, route..." onSearch={(v) => { setQ(v); setPage(1); }} />
      <Main>
        <Toolbar>
          <Tabs
            label="Day"
            value={day}
            onChange={(d) => {
              setDay(d);
              if (d !== "today") say("Plans for later days appear once routes are saved");
            }}
            items={[
              { id: "today", label: "Today", count: 12 },
              { id: "tomorrow", label: "Tomorrow", count: 14 },
              { id: "week", label: "This week", count: 78 },
            ]}
          />
          <Spacer />
          <Button icon="pin" href="/deliveries/plan">
            Plan routes
          </Button>
          <Button icon="plus" variant="primary" href="/deliveries/new">
            New delivery
          </Button>
        </Toolbar>

        <Kpis>
          <Kpi label="Deliveries today" value="12" sub="3 routes · 3 drivers" />
          <Kpi label="Delivered" value="9" chip="75%" sub="on time: 8 of 9" />
          <Kpi label="On route" value="3" sub="next drop 11:30 AM" />
          <Kpi label="Cash collected" value="₹8,500" sub="by drivers today" />
        </Kpis>

        <Body>
          <Card>
            <CardHeader
              title="Today’s drops"
              sub="In route order"
              action={
                <Tabs
                  label="Drop status"
                  value={filter}
                  onChange={(f) => {
                    setFilter(f);
                    setPage(1);
                  }}
                  items={[
                    { id: "all", label: "All", count: DROPS.length },
                    { id: "pending", label: "Pending", count: pending },
                    { id: "delivered", label: "Delivered", count: DROPS.length - pending },
                  ]}
                />
              }
            />
            <Table
              cols="46px minmax(0,1fr) 72px 110px 150px 110px"
              head={[{ label: "Stop" }, { label: "Customer" }, { label: "Driver" }, { label: "Window" }, { label: "Load", align: "right" }, { label: "Status", align: "right" }]}
            >
              {shown.map((d, i) => {
                const status: DropStatus = done.includes(d.customer) ? "DELIVERED" : d.status;
                return (
                  <Row key={d.stop} highlight={status === "ON ROUTE"} last={i === shown.length - 1} className="py-[9px]">
                    <span className="font-semibold text-[#171a1f]">{d.stop}</span>
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <Link href={`/deliveries/${d.stop}`} className="truncate text-[#171a1f] hover:underline">{d.customer}</Link>
                      <span className="text-[11.5px] text-[#6b707a]">{d.area}</span>
                    </span>
                    <span>{d.driver}</span>
                    <span>{d.window}</span>
                    <span className="text-right">{d.load}</span>
                    <span className="justify-self-end">
                      {status === "ON ROUTE" ? (
                        <button
                          type="button"
                          title="Mark delivered"
                          onClick={() => {
                            setDone((x) => [...x, d.customer]);
                            say(`${d.customer} marked delivered`);
                          }}
                        >
                          <Chip tone={TONE[status]}>{status}</Chip>
                        </button>
                      ) : (
                        <Chip tone={TONE[status]}>{status}</Chip>
                      )}
                    </span>
                  </Row>
                );
              })}
            </Table>
            <Pagination page={cur} pages={pages} onPage={setPage} label={`Showing ${shown.length} of ${rows.length} drops`} />
          </Card>

          <Side>
            <Card tone="cream" className="gap-3.5">
              <CardHeader title="Drivers on route" icon="truck" />
              <ul className="flex flex-col gap-3.5">
                {DRIVERS_ON_ROUTE.map((d) => (
                  <li key={d.name} className="flex flex-col gap-2">
                    <div className="flex items-center gap-2.5">
                      <Avatar text={initialsOf(d.name)} size={32} />
                      <span className="flex min-w-0 flex-col gap-0.5">
                        <span className="text-[13.5px] font-semibold text-[#171a1f]">{d.name}</span>
                        <span className="truncate text-[11.5px] font-medium text-[#6b707a]">{d.route}</span>
                      </span>
                      <span className="ml-auto text-[12px] font-semibold whitespace-nowrap text-[#171a1f]">
                        {d.done} of {d.total} stops
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-[#efe3c2]">
                      <div className="fx-bar h-full rounded-full bg-[#fac02e]" style={{ width: `${(d.done / d.total) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="lg:flex-1">
              <CardHeader title="Needs attention" sub={`${ATTENTION.length} issues today`} />
              <ul className="flex flex-col gap-2.5">
                {ATTENTION.map((a) => (
                  <li
                    key={a.title}
                    className={cn("flex items-start gap-2.5 rounded-[10px] px-3 py-2.5", a.tone === "amber" ? "bg-[#fff1d6]" : "bg-[#fde8e7]")}
                  >
                    <Icon name="warning" className={cn("mt-0.5 size-4 shrink-0", a.tone === "amber" ? "text-[#9e6105]" : "text-[#c71f1a]")} />
                    <span>
                      <span className="block text-[13px] font-semibold text-[#171a1f]">{a.title}</span>
                      <span className="block text-[11.5px] font-medium text-[#6b707a]">{a.sub}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          </Side>
        </Body>
      </Main>
    </Page>
  );
}
