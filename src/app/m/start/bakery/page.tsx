"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/components/ui/cn";
import { Icon } from "@/components/mobile/ui";
import { CITIES, KINDS, ShopSign, StepShell, inputBox, inputText, useOnboard } from "@/components/mobile/onboard";

/** Step 2: bakery name, kind and city. The shop sign on top fills in as you go. */
export default function Bakery() {
  const router = useRouter();
  const { data, save, ready } = useOnboard();
  const [bakery, setBakery] = useState("");
  const [kind, setKind] = useState("");
  const [city, setCity] = useState("");
  useEffect(() => { if (ready) { setBakery(data.bakery); setKind(data.kind); setCity(data.city); } }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  const ok = bakery.trim().length >= 2 && kind && city;

  return (
    <StepShell step={2} back="/m/start/account" title="Tell us about your bakery" sub="This goes on your bills and reminders."
      cta="Continue" disabled={!ok} onNext={() => { save({ bakery: bakery.trim(), kind, city }); router.push("/m/start/products"); }}>
      <ShopSign name={bakery} kind={kind} city={city} />
      <label className="block space-y-1.5">
        <span className="text-[12.5px] font-semibold text-[#4A4E57]">Bakery name</span>
        <span className={inputBox}>
          <Icon name="wheat" size={18} className="text-[#4A4E57]" />
          <input value={bakery} onChange={(e) => setBakery(e.target.value)} placeholder="Sunrise Bakers" autoComplete="organization" className={inputText} />
        </span>
      </label>
      <div className="space-y-2">
        <p className="text-[12.5px] font-semibold text-[#4A4E57]">What kind of bakery?</p>
        <div className="grid grid-cols-2 gap-2.5">
          {KINDS.map((k) => {
            const on = kind === k.label;
            return (
              <button key={k.label} type="button" aria-pressed={on} onClick={() => setKind(k.label)}
                className={cn("m-press relative rounded-[22px] border p-3.5 text-left transition-colors", on ? "border-[#22252A] bg-[#22252A] text-white" : "border-[#ECE8E0] bg-white text-[#171A1F]")}>
                <span className={cn("grid size-10 place-items-center rounded-[14px]", on ? "bg-[#FAC02E] text-[#171A1F]" : "bg-[#FFF6DC] text-[#9E6105]")}><Icon name={k.icon} size={19} /></span>
                <span className="mt-3 block text-[14px] font-bold">{k.label}</span>
                <span className={cn("block text-[11.5px] font-semibold", on ? "text-[#C9CCD2]" : "text-[#4A4E57]")}>{k.sub}</span>
                {on && <span className="m-pop absolute top-3 right-3 grid size-5 place-items-center rounded-full bg-[#FAC02E] text-[#171A1F]"><Icon name="check" size={12} stroke={3} /></span>}
              </button>
            );
          })}
        </div>
      </div>
      <div className="space-y-2">
        <p className="text-[12.5px] font-semibold text-[#4A4E57]">City</p>
        <div className="flex flex-wrap gap-2">
          {CITIES.map((c) => (
            <button key={c} type="button" aria-pressed={city === c} onClick={() => setCity(c)}
              className={cn("m-press rounded-full px-3.5 py-2.5 text-[13px] font-semibold", city === c ? "bg-[#22252A] text-white" : "border border-[#ECE8E0] bg-white text-[#171A1F]")}>{c}</button>
          ))}
        </div>
      </div>
    </StepShell>
  );
}
