"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { cn } from "@/components/ui/cn";
import { Icon } from "./ui";
import { EveningScene } from "./scene";

/** Phone onboarding answers (demo only: kept on this phone in localStorage). */
export type Member = { name: string; phone: string; role: string };
export type Item = { name: string; rate: number; unit: string };
export type OnboardData = {
  name: string; phone: string;
  bakery: string; kind: string; city: string;
  items: Item[]; itemsSource: "" | "csv" | "manual" | "list"; fileName: string;
  team: Member[];
  done: boolean;
};
const KEY = "cafco-mobile-onboard-v2";
const EMPTY: OnboardData = { name: "", phone: "", bakery: "", kind: "", city: "", items: [], itemsSource: "", fileName: "", team: [], done: false };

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

/** Where the white card starts on a setup step (300 on the 912 frame); pictures fit in the space above. */
export const STEP_TOP = "clamp(240px, calc(100dvh - 560px), 300px)";
export const ART_SPACE = `${STEP_TOP} - 114px`;

export const SUPPLY = ["Breads & buns", "Cakes & snacks", "Biscuits & packed", "Full range"];
export const CITIES = ["Kochi", "Thrissur", "Kozhikode", "Kannur"];
export const ROLES = ["Manager", "Sales", "Billing", "Stock", "Driver"] as const;

/** Yellow CAFCO call-to-action, same size everywhere (full card width x 56). */
export function Cta({ children, onClick, disabled, type = "button" }: { children: React.ReactNode; onClick?: () => void; disabled?: boolean; type?: "button" | "submit" }) {
  return (
    <button type={type} onClick={onClick} disabled={disabled}
      className="m-press flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#FAC02E] text-[15px] font-semibold text-[#171A1F] shadow-[0_6px_18px_rgba(222,160,20,0.3)] disabled:opacity-50 disabled:shadow-none">
      {children}
    </button>
  );
}

/** White rounded card that floats over the scene, pinned to the bottom. */
export function Card({ className, children, ref }: { className?: string; children: React.ReactNode; ref?: React.Ref<HTMLDivElement> }) {
  return <div ref={ref} className={cn("m-in absolute inset-x-3 bottom-3 flex flex-col rounded-[40px] bg-white", className)}>{children}</div>;
}

/**
 * One setup step: evening scene with a picture on top (back button, 4-part progress, Skip),
 * then a white card with a centred title, the form and a fixed yellow button.
 */
export function StepShell({ step, back, title, sub, art, children, cta, onNext, disabled, skip, foot }: {
  step: number; back: string; title: string; sub?: string; art: React.ReactNode; children: React.ReactNode;
  cta: string; onNext: () => void; disabled?: boolean; skip?: () => void; foot?: React.ReactNode;
}) {
  const router = useRouter();
  const top = STEP_TOP;
  return (
    <main className="relative h-dvh overflow-hidden md:h-[912px]">
      <EveningScene ground={top} moon="right-6 top-[124px] size-[54px]">
        <div className="absolute inset-x-0 bottom-0" style={{ top: 100 }}>{art}</div>
      </EveningScene>
      <header className="absolute inset-x-0 top-0 z-10 flex items-start gap-3 px-5 pt-[max(56px,calc(env(safe-area-inset-top)+12px))]">
        <button type="button" aria-label="Back" onClick={() => router.push(back)}
          className="m-press grid size-11 shrink-0 place-items-center rounded-full bg-white/15 text-white backdrop-blur"><Icon name="back" size={19} stroke={2.4} /></button>
        <div className="pt-[7px]">
          <div className="flex gap-1.5" aria-label={`Step ${step} of 4`}>
            {[1, 2, 3, 4].map((i) => (
              <span key={i} className={cn("h-1.5 w-[34px] rounded-full transition-colors", i < step ? "bg-white" : i === step ? "bg-[#FAC02E]" : "bg-white/25")} />
            ))}
          </div>
          <p className="mt-1.5 text-[12px] font-medium text-white">Step {step} of 4</p>
        </div>
        {skip && <button type="button" onClick={skip} className="m-press ml-auto pt-2.5 text-[14px] font-medium text-white">Skip</button>}
      </header>
      <div className="m-in absolute inset-x-3 bottom-3 z-10 flex flex-col rounded-[40px] bg-white" style={{ top }}>
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-6 pt-9 pb-4">
            <h1 className="text-center text-[26px] leading-tight font-bold tracking-[-0.02em] text-[#171A1F]">{title}</h1>
            {sub && <p className="mx-auto mt-2 max-w-[332px] text-center text-[14px] leading-[1.45] text-[#6B6F76]">{sub}</p>}
            <div className="mt-6 space-y-4">{children}</div>
          </div>
          <div className="px-6 pt-2 pb-6">
            <Cta onClick={onNext} disabled={disabled}>{cta}</Cta>
            {foot}
          </div>
        </div>
      </div>
    </main>
  );
}

export const field = "flex h-[54px] items-center gap-2.5 rounded-[16px] bg-[#F5F3EF] px-4 ring-[#FAC02E] transition-shadow focus-within:bg-white focus-within:ring-2";
export const fieldText = "w-full min-w-0 bg-transparent text-[15px] font-semibold text-[#171A1F] outline-none placeholder:font-medium placeholder:text-[#8A8E96]";
export const label = "mb-1.5 block text-[12.5px] font-medium text-[#4A4E57]";

export function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick}
      className={cn("m-press rounded-full px-3.5 py-2.5 text-[13px] font-semibold", on ? "bg-[#22252A] text-white" : "border border-[#E6E1D6] bg-white text-[#171A1F]")}>{children}</button>
  );
}
