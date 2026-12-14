"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { cn } from "@/components/ui/cn";
import { Icon, type IconName } from "./ui";

/** Phone onboarding answers (demo only: kept on this phone in localStorage). */
export type Member = { name: string; phone: string; role: string };
export type OnboardData = {
  name: string; phone: string;
  bakery: string; kind: string; city: string;
  products: string[];
  team: Member[];
  done: boolean;
};
const KEY = "cafco-mobile-onboard-v1";
const EMPTY: OnboardData = { name: "", phone: "", bakery: "", kind: "", city: "", products: [], team: [], done: false };

export function readOnboard(): OnboardData {
  try { return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return EMPTY; }
}

export function useOnboard() {
  const [data, setData] = useState<OnboardData>(EMPTY);
  const [ready, setReady] = useState(false);
  useEffect(() => { setData(readOnboard()); setReady(true); }, []);
  const save = useCallback((patch: Partial<OnboardData>) => {
    setData((d) => {
      const next = { ...d, ...patch };
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);
  return { data, save, ready };
}

export const KINDS: { label: string; sub: string; icon: IconName }[] = [
  { label: "Wholesale", sub: "Supply shops & cafés", icon: "truck" },
  { label: "Retail + wholesale", sub: "Counter and bulk", icon: "bag" },
  { label: "Central kitchen", sub: "Bake for outlets", icon: "wheat" },
  { label: "Distributor", sub: "Buy and resell", icon: "box" },
];
export const CITIES = ["Kochi", "Thrissur", "Kozhikode", "Thiruvananthapuram", "Kollam", "Kannur"];
export const ROLES = ["Manager", "Sales", "Billing", "Stock", "Driver"] as const;

const STEPS = ["Account", "Bakery", "Products", "Team"];

/** One onboarding step: back, 4-part progress, big question, content, fixed bottom button. */
export function StepShell({ step, back, title, sub, children, cta, onNext, disabled, skip, aside }: {
  step: number; back: string; title: React.ReactNode; sub?: string; children: React.ReactNode;
  cta: string; onNext: () => void; disabled?: boolean; skip?: () => void; aside?: React.ReactNode;
}) {
  const router = useRouter();
  return (
    <main className="min-h-dvh pb-[130px] md:min-h-[912px]">
      <header className="sticky top-0 z-30 bg-[#F5F3EF]/95 px-5 pt-[max(18px,env(safe-area-inset-top))] pb-3 backdrop-blur">
        <div className="flex items-center gap-3">
          <button type="button" aria-label="Back" onClick={() => router.push(back)}
            className="m-press grid size-11 place-items-center rounded-full border border-[#ECE8E0] bg-white text-[#171A1F]"><Icon name="back" size={19} stroke={2.2} /></button>
          <div className="flex-1">
            <div className="flex gap-1.5" aria-label={`Step ${step} of 4: ${STEPS[step - 1]}`}>
              {STEPS.map((s, i) => (
                <span key={s} className="h-[6px] flex-1 overflow-hidden rounded-full bg-[#E4DFD4]">
                  <span className={cn("block h-full rounded-full bg-[#22252A] transition-[width] duration-500", i < step - 1 ? "w-full" : i === step - 1 ? "m-grow w-full bg-[#FAC02E]" : "w-0")} />
                </span>
              ))}
            </div>
            <p className="mt-1.5 text-[11.5px] font-semibold text-[#4A4E57]">Step {step} of 4 · {STEPS[step - 1]}</p>
          </div>
          {skip ? (
            <button type="button" onClick={skip} className="m-press rounded-full px-3 py-2 text-[13px] font-bold text-[#9E6105]">Skip</button>
          ) : <span className="w-11" />}
        </div>
      </header>
      <div className="m-in space-y-5 px-5 pt-3">
        <div>
          <h1 className="text-[28px] leading-[1.15] font-bold tracking-[-0.02em] text-[#171A1F]">{title}</h1>
          {sub && <p className="mt-2 text-[14px] font-semibold text-[#4A4E57]">{sub}</p>}
        </div>
        {children}
      </div>
      <div className="fixed bottom-0 left-1/2 z-40 w-full max-w-[420px] -translate-x-1/2 bg-gradient-to-t from-[#F5F3EF] from-70% to-transparent px-5 pt-6 pb-[max(22px,env(safe-area-inset-bottom))]">
        {aside}
        <button type="button" disabled={disabled} onClick={onNext}
          className="m-press flex w-full items-center justify-center gap-2 rounded-full bg-[#FAC02E] py-4 text-[15px] font-semibold text-[#171A1F] shadow-[0_6px_18px_rgba(222,160,20,0.3)] disabled:opacity-50 disabled:shadow-none">
          {cta}<Icon name="next" size={17} stroke={2.4} />
        </button>
      </div>
    </main>
  );
}

/** Shop-front card that fills in while the owner types (striped awning + sign). */
export function ShopSign({ name, kind, city, open, className }: { name: string; kind?: string; city?: string; open?: boolean; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-[28px] border border-[#ECE8E0] bg-white", className)}>
      <div aria-hidden className="flex h-[34px]">
        {Array.from({ length: 9 }).map((_, i) => (
          <span key={i} className={cn("flex-1 rounded-b-[18px]", i % 2 ? "bg-white" : "bg-[#FAC02E]")} />
        ))}
      </div>
      <div className="flex items-center gap-3 px-4 pt-3 pb-4">
        <span className="grid size-[52px] shrink-0 place-items-center rounded-[18px] bg-[#22252A] text-[20px] font-bold text-[#FAC02E]">
          {(name.trim()[0] || "?").toUpperCase()}
        </span>
        <span className="min-w-0 flex-1">
          <span className={cn("block truncate text-[18px] font-bold", name.trim() ? "text-[#171A1F]" : "text-[#A9ADB4]")}>{name.trim() || "Your bakery name"}</span>
          <span className="block truncate text-[12.5px] font-semibold text-[#4A4E57]">{[kind, city].filter(Boolean).join(" · ") || "Type and kind of bakery"}</span>
        </span>
        <span className={cn("rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide transition-colors", open ? "m-pop bg-[#1A8547] text-white" : "bg-[#F7F5F1] text-[#666A73]")}>
          {open ? "OPEN" : "SOON"}
        </span>
      </div>
    </div>
  );
}

export const inputBox = "flex items-center gap-2.5 rounded-[18px] border border-[#ECE8E0] bg-white px-4 py-3.5 transition-[border-color,box-shadow] focus-within:border-[#FAC02E] focus-within:shadow-[0_0_0_1px_#FAC02E]";
export const inputText = "w-full min-w-0 bg-transparent text-[15px] font-semibold text-[#171A1F] outline-none placeholder:text-[#8A8E96]";
