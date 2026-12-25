"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { cn } from "@/components/ui/cn";
import { Icon } from "@/components/mobile/ui";
import { ASPECT, ShelfArt, fit } from "@/components/mobile/scene";
import { ART_SPACE, Chip, StepShell, useOnboard } from "@/components/mobile/onboard";
import { SAMPLE_PRODUCTS } from "@/lib/onboarding/sample";

const ALL = SAMPLE_PRODUCTS.map((p) => ({ name: p.name, rate: p.wholesaleRate / 100, unit: p.unit, category: p.category }));
const CATS = ["All", ...Array.from(new Set(ALL.map((p) => p.category)))];

/** Step 3b: tap the usual items to stock, with their usual wholesale rates. */
export default function ItemList() {
  const router = useRouter();
  const { data, save, ready } = useOnboard();
  const [cat, setCat] = useState("All");
  const [picked, setPicked] = useState<Set<string>>(new Set());
  useEffect(() => {
    if (!ready) return;
    setPicked(new Set(data.itemsSource === "list" ? data.items.map((i) => i.name) : ALL.slice(0, 4).map((i) => i.name)));
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  const shown = useMemo(() => ALL.filter((p) => cat === "All" || p.category === cat), [cat]);
  const toggle = (n: string) => setPicked((s) => { const x = new Set(s); if (x.has(n)) x.delete(n); else x.add(n); return x; });

  return (
    <StepShell step={3} back="/m/start/items" title="Pick from a ready list" sub="Tap the items you stock. You can change rates any time."
      art={<ShelfArt width={fit(230, ASPECT.shelf, ART_SPACE)} />} cta={picked.size ? `Add ${picked.size} item${picked.size > 1 ? "s" : ""}` : "Pick at least one item"} disabled={!picked.size}
      onNext={() => { save({ items: ALL.filter((p) => picked.has(p.name)).map(({ name, rate, unit }) => ({ name, rate, unit })), itemsSource: "list", fileName: "" }); router.push("/m/start/team"); }}>
      <div className="no-scrollbar -mx-6 flex gap-2 overflow-x-auto px-6">{CATS.map((c) => <Chip key={c} on={cat === c} onClick={() => setCat(c)}>{c}</Chip>)}</div>
      <div className="grid grid-cols-2 gap-2">
        {shown.map((p) => {
          const on = picked.has(p.name);
          return (
            <button key={p.name} type="button" aria-pressed={on} onClick={() => toggle(p.name)}
              className={cn("m-press relative rounded-[18px] border-2 p-3 text-left transition-colors", on ? "border-[#FAC02E] bg-[#FFFBED]" : "border-[#ECE8E0] bg-white")}>
              <span className={cn("absolute top-2.5 right-2.5 grid size-5 place-items-center rounded-full", on ? "bg-[#FAC02E] text-[#171A1F]" : "border-2 border-[#CFC8B8]")}>{on && <Icon name="check" size={12} stroke={3} />}</span>
              <span className="block pr-6 text-[13.5px] leading-snug font-bold text-[#171A1F]">{p.name}</span>
              <span className="mt-1 block text-[12px] text-[#6B6F76]">₹{p.rate} / {p.unit}</span>
            </button>
          );
        })}
      </div>
    </StepShell>
  );
}
