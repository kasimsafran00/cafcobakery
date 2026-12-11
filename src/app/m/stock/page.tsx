"use client";

import { useState } from "react";
import { Screen, SearchButton, TopBar } from "@/components/mobile/parts";
import { useMobile } from "@/components/mobile/store";
import { BigButton, Card, Chip, Circle, FilterChip, Icon, IconSq, Pills, Progress, Sheet } from "@/components/mobile/ui";
import { Choices, Label } from "@/components/mobile/forms";
import { cn } from "@/components/ui/cn";
import { STOCK, inr, type StockTab } from "@/lib/mobile/data";

const TABS: StockTab[] = ["Low stock", "Fast moving", "Expiring"];

export default function Stock() {
  const { toast } = useMobile();
  const [tab, setTab] = useState<StockTab>("Low stock");
  const low = STOCK.filter((s) => s.tag === "Low stock");
  const [basket, setBasket] = useState<string[]>(low.map((s) => s.name));
  const [review, setReview] = useState(false);
  const [sent, setSent] = useState(false);
  const [filters, setFilters] = useState(false);
  const [cat, setCat] = useState<"All" | "Breads" | "Cakes" | "Snacks">("All");
  const [sort, setSort] = useState<"Least left" | "Most left" | "A to Z">("Least left");
  const catOf = (i: string) => (i === "cake" ? "Cakes" : i === "cookie" ? "Snacks" : "Breads");
  const rows = STOCK.filter((s) => s.tag === tab && (cat === "All" || catOf(s.icon) === cat))
    .sort((a, b) => (sort === "Least left" ? a.left - b.left : sort === "Most left" ? b.left - a.left : a.name.localeCompare(b.name)));
  const chips = [cat !== "All" && cat, sort !== "Least left" && sort].filter(Boolean) as string[];
  const picked = low.filter((s) => basket.includes(s.name));
  const cost = picked.reduce((a, s) => a + (s.need - s.left) * s.unitPrice, 0);
  const toggle = (n: string) => setBasket((b) => (b.includes(n) ? b.filter((x) => x !== n) : [...b, n]));

  return (
    <Screen>
      <TopBar title="Stock" actions={<><SearchButton /><Circle icon="sliders" label="Filters" onClick={() => setFilters(true)} size={46} badge={chips.length || undefined} /></>} />

      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[13px] font-semibold text-[#4A4E57]">Stock health</p>
            <p className="text-[34px] leading-tight font-bold tracking-[-0.03em]">142 <span className="text-[16px] text-[#4A4E57]">items</span></p>
          </div>
          <Chip tone={sent ? "green" : "red"}>{sent ? "Reorder sent" : `${low.length} need reorder`}</Chip>
        </div>
        <div className="flex h-3 gap-1 overflow-hidden rounded-full">
          <span className="m-grow h-full rounded-full bg-[#1A8547]" style={{ flex: 135 }} />
          <span className="m-grow h-full rounded-full bg-[#FAC02E]" style={{ flex: 14 }} />
          <span className="m-grow h-full rounded-full bg-[#E5483D]" style={{ flex: 8 }} />
        </div>
        <div className="grid grid-cols-3 gap-2 text-[12px] font-semibold text-[#4A4E57]">
          <span><b className="block text-[18px] text-[#171A1F]">135</b>Healthy</span>
          <span><b className="block text-[18px] text-[#171A1F]">{low.length}</b>Low stock</span>
          <span><b className="block text-[18px] text-[#171A1F]">2</b>Expiring</span>
        </div>
      </Card>

      <Pills items={TABS} value={tab} onChange={setTab} />
      {chips.length > 0 && (
        <div className="flex gap-2">
          {chips.map((c) => <FilterChip key={c} label={c} onRemove={() => (c === cat ? setCat("All") : setSort("Least left"))} />)}
        </div>
      )}

      <div className="space-y-2.5">
        {rows.map((s) => {
          const on = basket.includes(s.name);
          return (
            <Card key={s.name + s.tag} className="flex items-center gap-3 p-3.5">
              <IconSq icon={s.icon} tone={s.tone} size={46} />
              <div className="min-w-0 flex-1 space-y-1.5">
                <p className="flex justify-between gap-2 text-[15px] font-semibold"><span className="truncate">{s.name}</span>
                  <span className={cn(tab === "Low stock" ? "text-[#C9372C]" : "text-[#171A1F]")}>{s.left} left</span></p>
                {tab === "Low stock" ? (
                  <>
                    <Progress value={s.left / s.need} color={s.left / s.need < 0.3 ? "#E5483D" : "#FAC02E"} h={6} />
                    <p className="text-[12px] font-semibold text-[#4A4E57]">Need {s.need} · order {s.need - s.left} for {inr((s.need - s.left) * s.unitPrice)}</p>
                  </>
                ) : (
                  <p className="text-[12px] font-semibold text-[#4A4E57]">{s.note}</p>
                )}
              </div>
              {tab === "Low stock" && (
                <button type="button" role="checkbox" aria-checked={on} aria-label={`Reorder ${s.name}`} onClick={() => toggle(s.name)}
                  className={cn("m-press grid size-9 shrink-0 place-items-center rounded-full", on ? "bg-[#22252A] text-[#FAC02E]" : "border border-[#ECE8E0] bg-white text-transparent")}>
                  <Icon name="check" size={16} stroke={2.6} />
                </button>
              )}
              {tab === "Expiring" && <Chip tone="amber">Sell first</Chip>}
            </Card>
          );
        })}
      </div>

      {!rows.length && <Card><p className="py-4 text-center text-[14px] font-semibold text-[#4A4E57]">Nothing here for these filters.</p></Card>}

      <Sheet open={filters} onClose={() => setFilters(false)} title="Filters" sub="Choose what the stock list shows">
        <Label>Category</Label>
        <Choices items={["All", "Breads", "Cakes", "Snacks"] as const} value={cat} onChange={setCat} />
        <Label>Sort by</Label>
        <Choices items={["Least left", "Most left", "A to Z"] as const} value={sort} onChange={setSort} />
        <div className="grid grid-cols-2 gap-2 pt-1">
          <BigButton kind="white" onClick={() => { setCat("All"); setSort("Least left"); }}>Clear</BigButton>
          <BigButton kind="dark" icon="check" onClick={() => setFilters(false)}>Show {rows.length} item{rows.length === 1 ? "" : "s"}</BigButton>
        </div>
      </Sheet>

      {tab === "Low stock" && (
        <BigButton kind="dark" icon="cart" disabled={!picked.length} onClick={() => setReview(true)}>
          Review reorder · {picked.length} items · {inr(cost)}
        </BigButton>
      )}

      <Sheet open={review} onClose={() => setReview(false)} title="Reorder basket" sub="Sent to Malabar Flour Mills">
        <div className="space-y-2">
          {picked.map((s) => (
            <div key={s.name} className="flex items-center gap-3 rounded-[18px] bg-[#F7F5F1] p-3">
              <IconSq icon={s.icon} tone={s.tone} size={38} />
              <span className="flex-1 text-[14px] font-semibold">{s.name}<span className="block text-[12px] text-[#4A4E57]">{s.need - s.left} × {inr(s.unitPrice)}</span></span>
              <span className="text-[14.5px] font-semibold">{inr((s.need - s.left) * s.unitPrice)}</span>
            </div>
          ))}
        </div>
        <p className="flex justify-between text-[15px] font-semibold"><span className="text-[#4A4E57]">Total</span><span className="text-[22px] font-bold">{inr(cost)}</span></p>
        <BigButton kind="yellow" icon="check" onClick={() => { setReview(false); setSent(true); toast(`Order sent · ${picked.length} items · ${inr(cost)}`); }}>
          Send purchase order
        </BigButton>
      </Sheet>
    </Screen>
  );
}
