"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ReminderDialog } from "@/components/app/dialogs";
import { Icon } from "@/components/app/icons";
import { Bar, Btn, Card, CardHead, Faces, More, Person, Screen, Stat, Status, Table, Tabs, TextLink, Trend, Who, muted } from "@/components/app/kit";
import { cn } from "@/components/ui/cn";
import { CountUp } from "@/components/ui/CountUp";
import { useOnboarding } from "@/lib/onboarding/store";
import { BILLS, SALES_HOURS, billTone, rs, slug } from "@/lib/demo/app";
import { total, useOrders } from "@/lib/demo/orders";

const TASKS = [
  { title: "Three items are running low", sub: "Bread, buns and cakes", action: "Order", href: "/inventory" },
  { title: "Sunrise is 12 days late", sub: "₹18,600 to collect", action: "Remind", remind: "Sunrise" },
  { title: "Purchase orders are ready", sub: "", action: "Approve", href: "/purchases" },
  { title: "Malabar Stores paid part", sub: "₹4,000 left to pay", action: "Remind", remind: "Malabar Stores" },
];
const FILTERS = ["All", "Paid", "Part paid", "Unpaid"] as const;

/** Overview (Figma 1507:7457). */
export default function Dashboard() {
  const name = (useOnboarding().state.account?.name ?? "Ameen").split(" ")[0];
  const [hello, setHello] = useState("Good afternoon");
  useEffect(() => {
    const h = new Date().getHours();
    setHello(h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening");
  }, []);
  const [tab, setTab] = useState<(typeof FILTERS)[number]>("All");
  const [remind, setRemind] = useState<string | null>(null);
  const [sent, setSent] = useState<string[]>([]);
  const { waiting } = useOrders();
  const tasks = TASKS.filter((t) => t.action !== "Approve" || waiting.length).map((t) => (t.action === "Approve" ? { ...t, sub: `${rs(total(waiting))} in total` } : t));
  const [hour, setHour] = useState(3);
  const bills = BILLS.filter((b) => tab === "All" || b.status === tab).slice(0, 5);

  return (
    <Screen title={`${hello}, ${name}`} sub="3 items are low, 2 payments are late" search="Search" action={<Btn icon="plus" href="/sales/new">New bill</Btn>}>
      <div className="grid gap-4 lg:h-[284px] lg:shrink-0 lg:grid-cols-[minmax(0,600fr)_minmax(0,534fr)]">
        <Card label="Today's sales" className="justify-between gap-4 p-[22px_24px] sm:pr-[252px]">
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h2 className="text-[17px] font-bold">Today&apos;s sales</h2>
            <span className="text-[15px] font-semibold text-[#17703f]">18.6% more than yesterday</span>
          </div>
          <CountUp text="₹2,84,650" className="text-[50px] leading-[56px] font-black tracking-[-0.03em]" />
          <div>
            <div className="mb-2.5 flex flex-wrap justify-between gap-x-3 text-[15px]">
              <b>71% of your ₹4,00,000 target</b>
              <span className={muted}>₹1,15,350 to go</span>
            </div>
            <Bar value={71} color="#fac02e" track="#dcdad3" />
          </div>
          <div className="flex items-center gap-6">
            <Btn icon="sales" href="/sales">See all bills</Btn>
            <More href="/reports" />
          </div>
          <Image src="/app/shop-scene.webp" alt="" width={708} height={756} priority className="absolute top-3 right-3 hidden h-[252px] w-[216px] rounded-[18px] object-cover sm:block lg:h-[calc(100%-24px)]" />
        </Card>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Stat label="Items sold" value="1,250" note="+8.2% this month" href="/reports" visual={<div className="pt-0.5"><Trend /></div>} />
          <Stat label="Active customers" value="43" note="+10% this month" href="/customers" visual={<Faces ids={["ravi", "suresh"]} more="+41" />} />
          <Stat label="Purchase spend" value="₹2.04L" note="+6.2% this month" href="/purchases" visual={<Trend shape="wave" color="#26282c" />} />
          <Stat dark className="ui-dark-soft" label="Gross profit" value="₹68,420" note="+12.4% this week" href="/reports" visual={<Trend shape="climb" dark />} />
        </div>
      </div>

      <div className="grid gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,330fr)_minmax(0,804fr)]">
        <Card tone="dark" className="ui-scroll">
          <div className="flex items-center gap-2.5 border-b border-[#33363b] pb-3">
            <Icon name="bell" className="size-[18px] text-[#fac02e]" />
            <h2 className="flex-1 text-[22px] leading-[30px] font-bold">Do these next</h2>
            <More href="/notifications" />
          </div>
          <ul className="flex flex-1 flex-col divide-y divide-[#33363b]">
            {tasks.map((t) => (
              <li key={t.title} className="flex min-h-[72px] flex-1 items-center">
                <Who
                  className="w-full"
                  title={t.title}
                  sub={t.sub}
                  right={
                    t.href ? (
                      <TextLink tone="yellow" href={t.href}>{t.action}</TextLink>
                    ) : (
                      <TextLink tone="yellow" onClick={() => setRemind(t.remind!)}>{sent.includes(t.remind!) ? "Sent" : t.action}</TextLink>
                    )
                  }
                />
              </li>
            ))}
          </ul>
        </Card>

        <div className="flex min-w-0 flex-col gap-4 lg:min-h-0">
          <Card className="lg:min-h-0 lg:flex-1">
            <CardHead title="Recent bills" right={<><Tabs label="Bills" items={FILTERS} value={tab} onChange={setTab} /><More href="/sales" /></>} />
            <Table
              cols="minmax(0,1fr) 90px 60px 84px 100px"
              head={["Shop", "Bill", "Items", "Amount", "Status"]}
              rows={bills.map((b) => ({
                key: b.no,
                href: `/sales/${slug(b.no)}`,
                cells: [<Who key="s" pic={<Person name={b.shop} size={34} />} title={b.shop} sub={b.time} />, b.no, b.items, <b key="a">{rs(b.amount)}</b>, <Status key="t" tone={billTone(b.status)}>{b.status}</Status>],
              }))}
            />
          </Card>
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_236px] lg:h-[212px] lg:shrink-0">
            <Card className="min-h-[212px]">
              <CardHead title="Sales by hour" sub={hour === 3 ? "Busiest at 9 AM, ₹62,400" : `${SALES_HOURS[hour].money} at ${SALES_HOURS[hour].label}`} right={<More href="/sales" />} />
              <div className="mt-2 flex flex-1 items-end gap-3" onMouseLeave={() => setHour(3)}>
                {SALES_HOURS.map((h, i) => (
                  <button key={h.label} type="button" aria-label={`${h.label}, ${h.money}`} onMouseEnter={() => setHour(i)} onFocus={() => setHour(i)} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
                    <span className={cn("fx-col w-full rounded-[7px] transition-colors duration-200", i === hour ? "bg-[#fac02e]" : "bg-[#26282c]")} style={{ height: `${(h.value / 114) * 80}%`, animationDelay: `${i * 0.04}s` }} />
                    <span className={cn("text-[14px] whitespace-nowrap", i === hour ? "font-bold" : muted)}>{h.label}</span>
                  </button>
                ))}
              </div>
            </Card>
            <Card className="group min-h-[212px] justify-between overflow-hidden bg-[#fcbf29]! bg-none! shadow-[0_16px_32px_-8px_#3d2b0f1c,0_2px_4px_#3d2b0f0d]! p-[16px_18px]!">
              <Image src="/app/best-seller.webp" alt="" width={708} height={648} className="absolute -top-3 right-0 w-[86%] transition-transform duration-500 [mask-image:linear-gradient(#000_80%,transparent)] group-hover:scale-105" />
              <h2 className="relative text-[15px] font-bold">Best seller</h2>
              <div className="relative">
                <p className="text-[19px] leading-7 font-bold">Milk bread</p>
                <div className="flex items-center justify-between">
                  <span className="text-[14px]">420 pieces sold</span>
                  <More href="/inventory/milk-bread" />
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
      <ReminderDialog shop={remind} onClose={() => setRemind(null)} onSent={(s) => setSent([...sent, s])} />
    </Screen>
  );
}
