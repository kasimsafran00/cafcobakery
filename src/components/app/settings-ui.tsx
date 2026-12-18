"use client";

import { Icon, type IconName } from "./icons";
import { cn } from "@/components/ui/cn";

/* Small form pieces shared by the Profile and Settings screens. */

export const INPUT = "h-[38px] w-full rounded-[10px] border border-[#cfcfcf] bg-white px-3 text-[13.5px] font-medium text-[#171a1f] outline-none focus-within:border-[#fac02e] focus:border-[#fac02e]";

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[12px] font-medium text-[#6b707a]">{label}</span>
      {children}
    </label>
  );
}

export function Select({ value, onChange, options, icon }: { value: string; onChange: (v: string) => void; options: string[]; icon?: IconName }) {
  return (
    <div className={cn(INPUT, "relative flex items-center gap-2")}>
      {icon && <Icon name={icon} className="size-4 shrink-0" />}
      <select value={value} onChange={(e) => onChange(e.target.value)} className="min-w-0 flex-1 cursor-pointer appearance-none bg-transparent pr-6 outline-none">
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      <Icon name="chevron" className="pointer-events-none absolute right-3 size-4" />
    </div>
  );
}

export function Info({ icon, title, sub }: { icon: IconName; title: string; sub: string }) {
  return (
    <li className="flex items-center gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-[8px] bg-[#fff1d6] text-[#9e6105]">
        <Icon name={icon} className="size-4" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[13.5px] font-semibold text-[#171a1f]">{title}</span>
        <span className="block text-[11.5px] font-medium text-[#6b707a]">{sub}</span>
      </span>
    </li>
  );
}

export function SecRow({ icon, title, sub, action }: { icon: IconName; title: string; sub: string; action: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-[8px] bg-[#fff1d6] text-[#9e6105]">
        <Icon name={icon} className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-semibold text-[#171a1f]">{title}</span>
        <span className="block truncate text-[11.5px] font-medium text-[#6b707a]">{sub}</span>
      </span>
      {action}
    </li>
  );
}

export function SmallBtn({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="rounded-[8px] border border-[#cfcfcf] bg-white px-2.5 py-1.5 text-[11.5px] font-semibold whitespace-nowrap text-[#171a1f] hover:bg-[#f7f7fa]">
      {children}
    </button>
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={cn("relative h-5 w-9 shrink-0 rounded-full transition-colors", on ? "bg-[#fac02e]" : "bg-[#e3e3e3]")}
    >
      <span className={cn("absolute top-0.5 size-4 rounded-full bg-white shadow transition-[left]", on ? "left-[18px]" : "left-0.5")} />
    </button>
  );
}
