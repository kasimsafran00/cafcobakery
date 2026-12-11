"use client";

import { useState } from "react";
import { Screen, SearchButton, TopBar } from "@/components/mobile/parts";
import { useMobile } from "@/components/mobile/store";
import { Avatar, BigButton, Card, CardHead, Chip, Circle, FilterChip, Pills, Row, Sheet, Tile } from "@/components/mobile/ui";
import { Choices, Label } from "@/components/mobile/forms";
import { CUSTOMERS, OTHER_DUES, ageBucket, dueOf, inr, isOverdue } from "@/lib/mobile/data";

const TABS = ["Overdue", "Due soon", "Paid"] as const;

export default function Dues() {
  const { customers, today, paid } = useMobile();
  const [tab, setTab] = useState<(typeof TABS)[number]>("Overdue");
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<"All types" | "Café" | "Retail" | "Hotel">("All types");
  const [sort, setSort] = useState<"Biggest due" | "Oldest first" | "A to Z">("Biggest due");

  const aging = [0, 1, 2].map((i) => OTHER_DUES.aging[i] + customers.flatMap((c) => c.bills).filter((b) => ageBucket(b) === i).reduce((s, b) => s + b.amount, 0));
  const total = aging[0] + aging[1] + aging[2];
  const overdue = aging[2];
  const withDues = customers.filter((c) => c.bills.length);
  const billCount = OTHER_DUES.bills + customers.reduce((s, c) => s + c.bills.length, 0);
  const promised = customers.reduce((s, c) => s + (c.bills.length ? c.promised ?? 0 : 0), 0);

  const oldest = (c: (typeof customers)[number]) => Math.max(...c.bills.map((b) => b.daysOld));
  const list = (
    tab === "Overdue" ? withDues.filter((c) => c.bills.some(isOverdue))
    : tab === "Due soon" ? withDues.filter((c) => !c.bills.some(isOverdue))
    : []
  )
    .filter((c) => kind === "All types" || c.kind === kind)
    .sort((a, b) => (sort === "Biggest due" ? dueOf(b) - dueOf(a) : sort === "Oldest first" ? oldest(b) - oldest(a) : a.name.localeCompare(b.name)));
  const chips = [kind !== "All types" && kind, sort !== "Biggest due" && sort].filter(Boolean) as string[];

  return (
    <Screen>
      <TopBar title="Collections" actions={<><SearchButton /><Circle icon="sliders" label="Filters" onClick={() => setOpen(true)} size={46} badge={chips.length || undefined} /></>} />

      {chips.length > 0 && (
        <div className="flex gap-2">
          {chips.map((c) => <FilterChip key={c} label={c} onRemove={() => (c === kind ? setKind("All types") : setSort("Biggest due"))} />)}
        </div>
      )}

      <Card className="space-y-4">
        <CardHead icon="wallet" title="Total to collect" sub={`${withDues.length + OTHER_DUES.customers} customers · ${billCount} bills`} />
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-[36px] leading-none font-bold tracking-[-0.03em]">{inr(total)}</span>
          <Chip>{inr(overdue)} OVERDUE</Chip>
        </div>
        <div className="space-y-3 rounded-[22px] border border-[#ECE8E0] bg-[#F7F5F1] p-3.5">
          <div className="flex h-2.5 gap-1">
            {aging.map((a, i) => <span key={i} className="m-grow rounded-full" style={{ flex: Math.max(a, 1), background: ["#FAC02E", "#F08A3C", "#E5483D"][i] }} />)}
          </div>
          <div className="grid grid-cols-3 text-[12px] font-semibold text-[#4A4E57]">
            {["0–7 days", "8–30 days", "30+ days"].map((l, i) => (
              <span key={l}><span className="mr-1 inline-block size-1.5 rounded-full align-middle" style={{ background: ["#FAC02E", "#F08A3C", "#E5483D"][i] }} />{l}<b className="block text-[15px] text-[#171A1F]">{inr(aging[i])}</b></span>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Tile hi icon="coins" label="Collected today" value={inr(today.collected)} sub={`${today.payments ?? 9} payments`} />
          <Tile icon="cal" label="Promised" value={inr(promised)} sub="this week" href={promised ? "/m/dues/hotel-paragon" : undefined} />
        </div>
      </Card>

      <Pills items={TABS} value={tab} onChange={setTab} />

      <Card className="space-y-2.5 p-3">
        {tab !== "Paid" && list.map((c) => {
          const od = c.bills.some(isOverdue);
          const oldest = Math.max(...c.bills.map((b) => b.daysOld));
          const soon = Math.min(...c.bills.map((b) => b.dueInDays ?? 99));
          return (
            <Row key={c.id} href={`/m/dues/${c.id}`} highlight={c.id === "sunrise"} lead={<Avatar initials={c.initials} bg={c.bg} />}
              title={c.name} sub={`${c.bills.length} bill${c.bills.length > 1 ? "s" : ""} · ${od ? `oldest ${oldest} days` : `due in ${soon} days`}`}
              right={inr(dueOf(c))} rchip={<Chip tone={od ? "red" : "amber"}>{od ? "OVERDUE" : "DUE SOON"}</Chip>} />
          );
        })}
        {tab === "Paid" && paid.map((p, i) => {
          const c = customers.find((x) => x.id === p.id) ?? CUSTOMERS[0];
          return <Row key={i} href={`/m/dues/${c.id}`} lead={<Avatar initials={c.initials} bg={c.bg} />} title={c.name} sub={`${p.when} · ${p.method}`} right={inr(p.amount)} rchip={<Chip tone="green">PAID</Chip>} />;
        })}
        {((tab === "Paid" && !paid.length) || (tab !== "Paid" && !list.length)) && (
          <p className="py-6 text-center text-[14px] font-semibold text-[#4A4E57]">
            {tab === "Paid" ? "No payments recorded yet today. Open a customer and tap Record payment." : chips.length ? "No customers match these filters." : "Nobody here. Nice work!"}
          </p>
        )}
      </Card>

      <Sheet open={open} onClose={() => setOpen(false)} title="Filters" sub="Narrow down the customer list">
        <Label>Customer type</Label>
        <Choices items={["All types", "Café", "Retail", "Hotel"] as const} value={kind} onChange={setKind} />
        <Label>Sort by</Label>
        <Choices items={["Biggest due", "Oldest first", "A to Z"] as const} value={sort} onChange={setSort} />
        <div className="grid grid-cols-2 gap-2 pt-1">
          <BigButton kind="white" onClick={() => { setKind("All types"); setSort("Biggest due"); }}>Clear</BigButton>
          <BigButton kind="dark" icon="check" onClick={() => setOpen(false)}>Show {list.length} customer{list.length === 1 ? "" : "s"}</BigButton>
        </div>
      </Sheet>
    </Screen>
  );
}
