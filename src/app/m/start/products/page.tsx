"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/components/ui/cn";
import { Icon, type IconName } from "@/components/mobile/ui";
import { useMobile } from "@/components/mobile/store";
import { StepShell, useOnboard } from "@/components/mobile/onboard";
import { SAMPLE_PRODUCTS } from "@/lib/onboarding/sample";

const ICON: Record<string, IconName> = { Bread: "wheat", Buns: "wheat", Cakes: "cake", Rusks: "cookie", Snacks: "cookie" };
const CATS = ["All", ...Array.from(new Set(SAMPLE_PRODUCTS.map((p) => p.category)))];

/** Step 3: tap the items you bake (from a typical Kerala list). */
export default function Products() {
  const router = useRouter();
  const { toast } = useMobile();
  const { data, save, ready } = useOnboard();
  const [picked, setPicked] = useState<string[]>([]);
  const [cat, setCat] = useState("All");
  useEffect(() => { if (ready) setPicked(data.products); }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  const list = SAMPLE_PRODUCTS.filter((p) => cat === "All" || p.category === cat);
  const toggle = (n: string) => setPicked((s) => (s.includes(n) ? s.filter((x) => x !== n) : [...s, n]));
  const allOn = list.every((p) => picked.includes(p.name));
  const done = (items: string[]) => { save({ products: items }); router.push("/m/start/team"); };

  return (
    <StepShell step={3} back="/m/start/bakery" title="What do you bake?" sub="Tap everything you sell. You can change prices and add more later."
      skip={() => done([])} cta={picked.length ? `Add ${picked.length} product${picked.length > 1 ? "s" : ""}` : "Pick at least one"} disabled={!picked.length} onNext={() => done(picked)}>
      <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
        {CATS.map((c) => (
          <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)}
            className={cn("m-press shrink-0 rounded-full px-3.5 py-2.5 text-[13px] font-semibold", cat === c ? "bg-[#22252A] text-white" : "border border-[#ECE8E0] bg-white text-[#171A1F]")}>{c}</button>
        ))}
      </div>
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-semibold text-[#4A4E57]">{picked.length} of {SAMPLE_PRODUCTS.length} picked</p>
        <button type="button" onClick={() => setPicked((s) => (allOn ? s.filter((n) => !list.some((p) => p.name === n)) : Array.from(new Set([...s, ...list.map((p) => p.name)]))))}
          className="m-press text-[13px] font-bold text-[#9E6105]">{allOn ? "Clear these" : "Select all"}</button>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        {list.map((p) => {
          const on = picked.includes(p.name);
          return (
            <button key={p.name} type="button" aria-pressed={on} onClick={() => toggle(p.name)}
              className={cn("m-press relative rounded-[22px] border p-3 text-left transition-colors", on ? "border-[#F4DC9A] bg-[#FFF6DC]" : "border-[#ECE8E0] bg-white")}>
              <span className={cn("grid size-10 place-items-center rounded-[14px]", on ? "bg-[#FAC02E] text-[#171A1F]" : "bg-[#F7F5F1] text-[#4A4E57]")}><Icon name={ICON[p.category] ?? "box"} size={19} /></span>
              <span className="mt-2.5 block truncate text-[14px] font-bold text-[#171A1F]">{p.name}</span>
              <span className="block text-[12px] font-semibold text-[#4A4E57]">₹{p.wholesaleRate / 100} / {p.unit}</span>
              <span className={cn("absolute top-3 right-3 grid size-6 place-items-center rounded-full transition-colors", on ? "bg-[#22252A] text-[#FAC02E]" : "border border-[#DAD6CE] bg-white text-transparent")}>
                <Icon name={on ? "check" : "plus"} size={13} stroke={3} className={on ? "" : "text-[#8A8E96]"} />
              </span>
            </button>
          );
        })}
      </div>
      <button type="button" onClick={() => toast("Price list upload is coming to the phone app soon")}
        className="m-press flex w-full items-center gap-3 rounded-[22px] border border-dashed border-[#CFC8B8] bg-white/60 p-3.5 text-left">
        <span className="grid size-10 place-items-center rounded-[14px] bg-[#F7F5F1]"><Icon name="file" size={19} /></span>
        <span className="flex-1"><span className="block text-[14px] font-bold">Have a price list?</span><span className="block text-[12px] font-semibold text-[#4A4E57]">Upload Excel or CSV instead</span></span>
        <Icon name="chev" size={18} className="text-[#4A4E57]" />
      </button>
    </StepShell>
  );
}
