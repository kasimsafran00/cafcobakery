"use client";

import { useRouter } from "next/navigation";
import { cn } from "@/components/ui/cn";
import { Screen, TopBar } from "./parts";
import { Card, Icon, IconSq, type IconName } from "./ui";
import type { Tone } from "@/lib/mobile/data";

/** Full-screen form opened from the Quick actions menu: back button, cards, fixed yellow button. */
export function ActionPage({ title, children, cta, ctaIcon = "check", disabled, onSubmit }: {
  title: string; children: React.ReactNode; cta: string; ctaIcon?: IconName; disabled?: boolean; onSubmit: () => void;
}) {
  return (
    <>
      <Screen className="pb-[130px]">
        <TopBar title={title} back="/m" />
        {children}
      </Screen>
      <div className="fixed bottom-0 left-1/2 z-40 w-full max-w-[420px] -translate-x-1/2 px-5 pt-3 pb-[max(22px,env(safe-area-inset-bottom))]">
        <button type="button" disabled={disabled} onClick={onSubmit}
          className="m-press flex w-full items-center justify-center gap-2 rounded-full bg-[#FAC02E] py-4 text-[15px] font-semibold text-[#171A1F] shadow-[0_6px_18px_rgba(222,160,20,0.3)] disabled:opacity-50">
          <Icon name={ctaIcon} size={17} stroke={2.4} />{cta}
        </button>
      </div>
    </>
  );
}

export const Label = ({ children }: { children: React.ReactNode }) => <p className="text-[13px] font-semibold text-[#171A1F]">{children}</p>;

export function Stepper({ value, onChange, name }: { value: number; onChange: (v: number) => void; name: string }) {
  return (
    <span className="flex items-center gap-2">
      <button type="button" aria-label={"Less " + name} onClick={() => onChange(Math.max(0, value - 1))}
        className={cn("m-press grid size-[34px] place-items-center rounded-full border border-[#ECE8E0] bg-white", value ? "text-[#171A1F]" : "text-[#A9ADB4]")}><Icon name="minus" size={15} stroke={2.2} /></button>
      <span className={cn("w-7 text-center text-[15px] font-bold tabular-nums", value ? "text-[#171A1F]" : "text-[#666A73]")}>{value}</span>
      <button type="button" aria-label={"More " + name} onClick={() => onChange(value + 1)}
        className="m-press grid size-[34px] place-items-center rounded-full bg-[#22252A] text-white"><Icon name="plus" size={15} stroke={2.2} /></button>
    </span>
  );
}

export function ItemRow({ icon, tone, title, sub, value, onChange }: { icon: IconName; tone: Tone; title: string; sub: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className={cn("flex items-center gap-3 rounded-[20px] p-2.5 pl-3 transition-colors", value ? "border border-[#F4DC9A] bg-[#FFF6DC]" : "border border-transparent bg-[#F7F5F1]")}>
      <IconSq icon={icon} tone={tone} size={38} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[14.5px] font-semibold">{title}</span>
        <span className="block truncate text-[11.5px] font-semibold text-[#4A4E57]">{sub}</span>
      </span>
      <Stepper value={value} onChange={onChange} name={title} />
    </div>
  );
}

export function Choices<T extends string>({ items, value, onChange }: { items: readonly T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((it) => (
        <button key={it} type="button" aria-pressed={it === value} onClick={() => onChange(it)}
          className={cn("m-press rounded-full px-3.5 py-2.5 text-[13px] font-semibold", it === value ? "bg-[#22252A] text-white" : "border border-[#ECE8E0] bg-white text-[#171A1F]")}>{it}</button>
      ))}
    </div>
  );
}

export function Field({ label, value, onChange, placeholder, inputMode }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; inputMode?: "text" | "tel" }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[12.5px] font-semibold text-[#4A4E57]">{label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} inputMode={inputMode}
        className="w-full rounded-[16px] border border-[#ECE8E0] bg-[#F7F5F1] px-4 py-3 text-[15px] font-semibold text-[#171A1F] outline-none transition-colors placeholder:text-[#8A8E96] focus:border-[#FAC02E] focus:bg-white focus:ring-1 focus:ring-[#FAC02E]" />
    </label>
  );
}

export function Line({ a, b, big }: { a: string; b: string; big?: boolean }) {
  return (
    <p className="flex items-center justify-between">
      <span className={cn("font-semibold", big ? "text-[14px] text-[#171A1F]" : "text-[13px] text-[#4A4E57]")}>{a}</span>
      <span className={cn("text-[#171A1F]", big ? "text-[26px] font-bold tracking-[-0.02em]" : "text-[13px] font-semibold")}>{b}</span>
    </p>
  );
}

export { Card };
export const useBackHome = () => {
  const r = useRouter();
  return () => r.push("/m");
};
