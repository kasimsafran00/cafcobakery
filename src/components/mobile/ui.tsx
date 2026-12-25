"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/components/ui/cn";
import type { Tone } from "@/lib/mobile/data";

/* Small UI kit for the owner mobile app. Every tappable element gets the
   press micro-interaction from the `.m-press` class (see globals.css). */

const P: Record<string, React.ReactNode> = {
  search: (<><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></>),
  bell: (<><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></>),
  sliders: (<><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M2 14h4M10 8h4M18 16h4" /></>),
  x: (<><path d="M18 6 6 18M6 6l12 12" /></>),
  arrow: (<><path d="M7 17 17 7M7 7h10v10" /></>),
  back: (<path d="m15 18-6-6 6-6" />),
  next: (<path d="M5 12h14m-6-6 6 6-6 6" />),
  more: (<><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /><circle cx="5" cy="12" r="1" /></>),
  grid: (<><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /></>),
  chart: (<><path d="M3 3v16a2 2 0 0 0 2 2h16" /><path d="M8 17V10M13 17V6M18 17v-4" /></>),
  plus: (<path d="M5 12h14M12 5v14" />),
  box: (<><path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z" /><path d="M12 22V12" /><path d="m3.3 7 7.7 4.7a2 2 0 0 0 2 0L20.7 7" /></>),
  wallet: (<><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" /><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" /></>),
  trend: (<><path d="m22 7-8.5 8.5-5-5L2 17" /><path d="M16 7h6v6" /></>),
  bag: (<><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></>),
  coins: (<><circle cx="8" cy="8" r="6" /><path d="M18.09 10.37A6 6 0 1 1 10.34 18" /><path d="M7 6h1v4" /><path d="m16.71 13.88.7.71-2.82 2.82" /></>),
  receipt: (<><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z" /><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8" /><path d="M12 17.5v-11" /></>),
  cal: (<><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>),
  alert: (<><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /><path d="M12 9v4M12 17h.01" /></>),
  wheat: (<><path d="M2 22 16 8" /><path d="M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z" /><path d="M7.47 8.53 9 7l1.53 1.53a3.5 3.5 0 0 1 0 4.94L9 15l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z" /><path d="M11.47 4.53 13 3l1.53 1.53a3.5 3.5 0 0 1 0 4.94L13 11l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z" /><path d="M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4Z" /></>),
  cookie: (<><path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5" /><path d="M8.5 8.5v.01M16 15.5v.01M12 12v.01M11 17v.01M7 14v.01" /></>),
  cake: (<><path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8" /><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1" /><path d="M2 21h20M7 8v3M12 8v3M17 8v3" /></>),
  phone: (<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z" />),
  msg: (<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />),
  check: (<path d="M20 6 9 17l-5-5" />),
  users: (<><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>),
  cart: (<><circle cx="8" cy="21" r="1" /><circle cx="19" cy="21" r="1" /><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" /></>),
  truck: (<><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" /><path d="M15 18H9" /><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14" /><circle cx="17" cy="18" r="2" /><circle cx="7" cy="18" r="2" /></>),
  file: (<><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4M8 13h8M8 17h5" /></>),
  gear: (<><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" /></>),
  help: (<><circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01" /></>),
  globe: (<><circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20" /></>),
  logout: (<><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="m16 17 5-5-5-5M21 12H9" /></>),
  chev: (<path d="m9 18 6-6-6-6" />),
  cash: (<><rect x="2" y="6" width="20" height="12" rx="2" /><circle cx="12" cy="12" r="2" /><path d="M6 12h.01M18 12h.01" /></>),
  card: (<><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></>),
  minus: (<path d="M5 12h14" />),
  lock: (<><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></>),
  eye: (<><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>),
  eyeOff: (<><path d="M9.9 4.24A9 9 0 0 1 12 4c7 0 10 8 10 8a13.2 13.2 0 0 1-1.67 2.68M6.61 6.61A13.5 13.5 0 0 0 2 12s3 7 10 7a9.7 9.7 0 0 0 5.39-1.61" /><path d="m2 2 20 20" /><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" /></>),
  login: (<><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><path d="m10 17 5-5-5-5M15 12H3" /></>),
  star: (<path d="M12 3l1.9 5.8H20l-4.9 3.6 1.9 5.8L12 14.6l-4.9 3.6 1.9-5.8L4 8.8h6.1z" />),
  send: (<><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></>),
};
export type IconName = keyof typeof P;

export function Icon({ name, size = 20, stroke = 1.9, className }: { name: IconName; size?: number; stroke?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={cn("shrink-0", className)}>
      {P[name]}
    </svg>
  );
}

export const TONES: Record<Tone, [string, string]> = {
  amber: ["#FFF6DC", "#9E6105"],
  rust: ["#FDEDE3", "#B5532A"],
  violet: ["#F2EAFD", "#8B4FD0"],
  blue: ["#E9EEFF", "#3E5BD8"],
  green: ["#E5F5EC", "#1A8547"],
  grey: ["#F7F5F1", "#171A1F"],
};

type Tap = { href?: string; onClick?: () => void; label?: string; className?: string; children: React.ReactNode; disabled?: boolean };
/** Link or button with the shared press effect. */
export function Tap({ href, onClick, label, className, children, disabled }: Tap) {
  const cls = cn("m-press", className);
  if (href) return <Link href={href} aria-label={label} className={cls} onClick={onClick}>{children}</Link>;
  return <button type="button" aria-label={label} onClick={onClick} disabled={disabled} className={cls}>{children}</button>;
}

export function Circle({ icon, label, href, onClick, size = 44, dark, yellow, badge, className }: { icon: IconName; label: string; href?: string; onClick?: () => void; size?: number; dark?: boolean; yellow?: boolean; badge?: number; className?: string }) {
  return (
    <Tap href={href} onClick={onClick} label={label}
      className={cn("relative grid place-items-center rounded-full", dark ? "bg-[#22252A] text-white" : yellow ? "bg-[#FAC02E] text-[#171A1F] shadow-[0_4px_14px_rgba(222,160,20,0.35)]" : "border border-[#ECE8E0] bg-white text-[#171A1F]", className)}>
      <span style={{ width: size, height: size }} className="grid place-items-center">
        <Icon name={icon} size={Math.round(size * 0.42)} />
      </span>
      {badge ? <span className="absolute -top-0.5 -right-0.5 grid size-4 place-items-center rounded-full bg-[#E5483D] text-[9.5px] font-bold text-white">{badge}</span> : null}
    </Tap>
  );
}

export function Avatar({ initials, bg = "#FFE9A8", fg = "#171A1F", size = 44, className }: { initials: string; bg?: string; fg?: string; size?: number; className?: string }) {
  return (
    <span className={cn("grid shrink-0 place-items-center rounded-full font-semibold", className)} style={{ width: size, height: size, background: bg, color: fg, fontSize: size >= 60 ? 20 : size >= 40 ? 14 : 11.5 }}>
      {initials}
    </span>
  );
}

export function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <section className={cn("rounded-[28px] border border-[#ECE8E0] bg-white p-4 shadow-[0_8px_24px_rgba(89,71,38,0.06)]", className)}>{children}</section>;
}

export function CardHead({ icon, title, sub, href, label }: { icon: IconName; title: string; sub?: string; href?: string; label?: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid size-10 place-items-center rounded-full border border-[#ECE8E0] bg-[#F7F5F1]"><Icon name={icon} size={17} /></span>
      <div className="min-w-0 flex-1">
        <h2 className="text-[15.5px] font-semibold text-[#171A1F]">{title}</h2>
        {sub && <p className="text-[11.5px] font-semibold text-[#4A4E57]">{sub}</p>}
      </div>
      {href && <Circle icon="arrow" label={label ?? "Open " + title} href={href} size={40} />}
    </div>
  );
}

export function Tile({ icon, label, value, sub, hi, href }: { icon: IconName; label: string; value: string; sub?: string; hi?: boolean; href?: string }) {
  const inner = (
    <>
      <span className="flex items-center gap-2">
        <span className={cn("grid size-7 place-items-center rounded-full", hi ? "bg-white/70" : "border border-[#ECE8E0] bg-white")}><Icon name={icon} size={14} /></span>
        <span className={cn("text-[12.5px] font-semibold", hi ? "text-[#3A2D0A]" : "text-[#4A4E57]")}>{label}</span>
      </span>
      <span className="mt-5 block text-[26px] leading-none font-semibold tracking-[-0.02em] text-[#171A1F]">{value}</span>
      {sub && <span className={cn("mt-1.5 block text-[11px] font-semibold", hi ? "text-[#4F3F12]" : "text-[#666A73]")}>{sub}</span>}
    </>
  );
  const cls = cn("block rounded-[22px] p-3.5 text-left", hi ? "bg-[linear-gradient(135deg,#FFE18C,#FFF7E3)]" : "border border-[#ECE8E0] bg-[#F7F5F1]");
  return href ? <Tap href={href} className={cls}>{inner}</Tap> : <div className={cls}>{inner}</div>;
}

export function IconSq({ icon, tone, size = 40 }: { icon: IconName; tone: Tone; size?: number }) {
  const [bg, fg] = TONES[tone];
  return <span className="grid shrink-0 place-items-center rounded-[14px]" style={{ width: size, height: size, background: bg, color: fg }}><Icon name={icon} size={Math.round(size * 0.46)} /></span>;
}

export function Chip({ children, tone = "red" }: { children: React.ReactNode; tone?: "red" | "amber" | "green" }) {
  const c = tone === "red" ? "bg-[#FCE9E7] text-[#C9372C]" : tone === "amber" ? "bg-[#FFF1D6] text-[#9E6105]" : "bg-[#E5F5EC] text-[#1A8547]";
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap", c)}>{children}</span>;
}

export function FilterChip({ label, icon, dark, onRemove }: { label: string; icon?: IconName; dark?: boolean; onRemove: () => void }) {
  return (
    <Tap onClick={onRemove} label={"Remove filter " + label} className={cn("inline-flex items-center gap-2 rounded-full px-3.5 py-2.5 text-[13.5px] font-semibold", dark ? "bg-[#22252A] text-white" : "border border-[#ECE8E0] bg-white text-[#171A1F]")}>
      {icon && <Icon name={icon} size={15} />}
      {label}
      <Icon name="x" size={13} stroke={2.2} />
    </Tap>
  );
}

/** Dark-pill tabs (structure from the reference, CAFCO colours). */
export function Pills<T extends string>({ items, value, onChange, icons }: { items: readonly T[]; value: T; onChange: (v: T) => void; icons?: Partial<Record<T, IconName>> }) {
  return (
    <div role="tablist" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
      {items.map((it) => {
        const on = it === value;
        const ic = icons?.[it];
        return (
          <button key={it} role="tab" aria-selected={on} type="button" onClick={() => onChange(it)}
            className={cn("m-press inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-[11px] text-[13.5px] font-semibold", on ? "bg-[#22252A] text-white" : "border border-[#ECE8E0] bg-white text-[#171A1F]")}>
            {ic && <Icon name={ic} size={14} />}
            {it}
          </button>
        );
      })}
    </div>
  );
}

/** Soft segmented control inside a card. */
export function Segment<T extends string>({ items, value, onChange }: { items: readonly T[]; value: T; onChange: (v: T) => void }) {
  const i = Math.max(0, items.indexOf(value));
  return (
    <div role="tablist" className="relative grid rounded-full border border-[#ECE8E0] bg-[#F7F5F1] p-1" style={{ gridTemplateColumns: `repeat(${items.length}, 1fr)` }}>
      <span aria-hidden className="absolute top-1 bottom-1 left-1 rounded-full bg-white shadow-[0_2px_8px_rgba(89,71,38,0.08)] transition-transform duration-300 ease-[cubic-bezier(0.3,0.7,0.3,1)]"
        style={{ width: `calc((100% - 8px) / ${items.length})`, transform: `translateX(${i * 100}%)` }} />
      {items.map((it) => (
        <button key={it} role="tab" aria-selected={it === value} type="button" onClick={() => onChange(it)}
          className={cn("m-press relative z-10 rounded-full py-2 text-[13px] font-semibold transition-colors", it === value ? "text-[#171A1F]" : "text-[#666A73]")}>
          {it}
        </button>
      ))}
    </div>
  );
}

export function Row({ lead, title, sub, right, rchip, num, href, onClick, highlight, trailing }: { lead: React.ReactNode; title: string; sub?: string; right?: string; rchip?: React.ReactNode; num?: string; href?: string; onClick?: () => void; highlight?: boolean; trailing?: React.ReactNode }) {
  const inner = (
    <>
      {num && <span className="text-[12px] font-semibold text-[#666A73]">{num}</span>}
      {lead}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[14.5px] font-semibold text-[#171A1F]">{title}</span>
        {sub && <span className="block truncate text-[11.5px] font-semibold text-[#4A4E57]">{sub}</span>}
      </span>
      {(right || rchip) && (
        <span className="flex flex-col items-end gap-1">
          {right && <span className="text-[15px] font-semibold text-[#171A1F]">{right}</span>}
          {rchip}
        </span>
      )}
      {trailing}
    </>
  );
  const cls = cn("flex w-full items-center gap-3 rounded-[20px] p-3 text-left", highlight ? "border border-[#F4DC9A] bg-[#FFF6DC]" : "bg-[#F7F5F1]");
  if (href || onClick) return <Tap href={href} onClick={onClick} className={cls}>{inner}</Tap>;
  return <div className={cls}>{inner}</div>;
}

export function BigButton({ children, icon, onClick, href, kind = "dark", disabled }: { children: React.ReactNode; icon?: IconName; onClick?: () => void; href?: string; kind?: "dark" | "yellow" | "white"; disabled?: boolean }) {
  return (
    <Tap href={href} onClick={onClick} disabled={disabled}
      className={cn("flex w-full items-center justify-center gap-2 rounded-full px-4 py-[14px] text-[14px] font-semibold disabled:opacity-50",
        kind === "dark" ? "bg-[#22252A] text-white" : kind === "yellow" ? "bg-[#FAC02E] text-[#171A1F] shadow-[0_6px_18px_rgba(222,160,20,0.3)]" : "border border-[#ECE8E0] bg-white text-[#171A1F]")}>
      {icon && <Icon name={icon} size={16} className={kind === "dark" ? "text-[#FAC02E]" : ""} />}
      {children}
    </Tap>
  );
}

export function Progress({ value, color = "#FAC02E", track = "#ECE6DA", h = 8 }: { value: number; color?: string; track?: string; h?: number }) {
  return (
    <div className="w-full overflow-hidden rounded-full" style={{ background: track, height: h }}>
      <div className="m-grow h-full rounded-full" style={{ width: `${Math.min(100, Math.max(2, value * 100))}%`, background: color }} />
    </div>
  );
}

/** Bottom sheet. Rendered into <body> so animated (transformed) parents can't trap it. */
export function Sheet({ open, onClose, title, sub, children }: { open: boolean; onClose: () => void; title: string; sub?: string; children: React.ReactNode }) {
  const [host, setHost] = useState<HTMLElement | null>(null);
  useEffect(() => setHost(document.querySelector<HTMLElement>(".m-app") ?? document.body), []);
  if (!host) return null;
  return createPortal(
    <div className={cn("fixed inset-0 z-50 transition-[visibility] duration-300", open ? "visible" : "invisible")} aria-hidden={!open}>
      <button type="button" aria-label="Close" onClick={onClose} className={cn("absolute inset-0 bg-[#171A1F]/45 transition-opacity duration-300", open ? "opacity-100" : "opacity-0")} />
      <div role="dialog" aria-modal="true" aria-label={title}
        className={cn("absolute bottom-0 left-1/2 max-h-[92dvh] w-full max-w-[420px] -translate-x-1/2 overflow-y-auto rounded-t-[32px] bg-white px-5 pt-3 pb-[max(28px,env(safe-area-inset-bottom))] transition-transform duration-[380ms] ease-[cubic-bezier(0.2,0.8,0.2,1)]",
          open ? "translate-y-0" : "translate-y-full")}>
        <div className="mx-auto h-[5px] w-10 rounded-full bg-[#DAD6CE]" />
        <div className="mt-4 flex items-start gap-3">
          <div className="flex-1">
            <h2 className="text-[21px] font-semibold text-[#171A1F]">{title}</h2>
            {sub && <p className="text-[12.5px] font-semibold text-[#4A4E57]">{sub}</p>}
          </div>
          <Circle icon="x" label="Close" onClick={onClose} size={40} className="bg-[#F7F5F1]" />
        </div>
        <div className="mt-4 space-y-4">{children}</div>
      </div>
    </div>,
    host,
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}
      className={cn("m-press relative h-[22px] w-[38px] shrink-0 rounded-full transition-colors", on ? "bg-[#FAC02E]" : "bg-[#E2E3E6]")}>
      <span className={cn("absolute top-[3px] size-4 rounded-full bg-white shadow transition-[left] duration-200", on ? "left-[19px]" : "left-[3px]")} />
    </button>
  );
}
