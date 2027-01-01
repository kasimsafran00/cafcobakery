"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from "react";
import { cn } from "@/components/ui/cn";
import { CountUp } from "@/components/ui/CountUp";
import { GlobalSearch } from "./GlobalSearch";
import { Icon, type IconName } from "./icons";

/* Shared pieces of the owner app (Figma "Dashboard • New concept", 1498:7359). */

type Go = { href?: string; onClick?: () => void };
/** A link when there's somewhere to go, a button when there's something to do. */
function Act({ href, onClick, className, children, ...rest }: Go & { className?: string; children: React.ReactNode; type?: "submit" | "button"; disabled?: boolean; "aria-label"?: string }) {
  if (href?.startsWith("/")) return <Link href={href} onClick={onClick} className={className} aria-label={rest["aria-label"]}>{children}</Link>;
  if (href) return <a href={href} className={className} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" aria-label={rest["aria-label"]}>{children}</a>;
  return <button type="button" onClick={onClick} className={className} {...rest}>{children}</button>;
}

/* ───────── Screen frame ───────── */

export function Screen({
  title,
  sub,
  back,
  search,
  onSearch,
  action,
  onSubmit,
  children,
}: {
  title: string;
  sub: string;
  back?: string;
  search?: string;
  onSearch?: (q: string) => void;
  action?: React.ReactNode;
  onSubmit?: () => void;
  children: React.ReactNode;
}) {
  const body = <div className="ui-screen flex flex-col gap-4 lg:min-h-0 lg:flex-1">{children}</div>;
  return (
    <div className="flex min-h-full flex-col px-4 pb-6 lg:h-full lg:min-h-0 lg:py-8 lg:pr-8 lg:pl-[14px]">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-3 py-4 lg:gap-x-5 lg:h-[84px] lg:shrink-0 lg:flex-nowrap lg:py-0 lg:pb-1">
        {back && (
          <Link href={back} aria-label="Back" className="grid size-[42px] shrink-0 place-items-center rounded-full bg-white transition-colors hover:bg-[#ffefc0] active:bg-[#f8db8c]">
            <Icon name="back" className="size-[18px]" />
          </Link>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="text-[24px] lg:truncate lg:text-[29px] leading-[34px] font-bold tracking-[-0.018em]">{title}</h1>
          <p className="mt-0.5 text-[15px] lg:truncate text-[#62656b]">{sub}</p>
        </div>
        {search && <GlobalSearch placeholder={search} onSearch={onSearch} />}
        <Link href="/notifications" aria-label="Notifications" className="group relative grid size-9 shrink-0 place-items-center rounded-full transition-colors hover:bg-white">
          <Icon name="bell" className="size-[22px] origin-top transition-transform group-hover:rotate-12" />
        </Link>
        {action}
      </header>
      {onSubmit ? (
        <form
          className="contents"
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit();
          }}
        >
          {body}
        </form>
      ) : (
        body
      )}
    </div>
  );
}

/** Main column + the 330px side column. */
export function Split({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("grid gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,804fr)_minmax(0,330fr)]", className)}>{children}</div>;
}
export function Col({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex min-w-0 flex-col gap-4 lg:min-h-0", className)}>{children}</div>;
}

/* ───────── Cards ───────── */

export function Card({ tone = "white", className, children, label }: { tone?: "white" | "dark" | "yellow"; className?: string; children: React.ReactNode; label?: string }) {
  return (
    <section aria-label={label} className={cn("ui-card p-[20px_22px]", tone === "dark" && "ui-dark", tone === "yellow" && "ui-yellow", className)}>
      {children}
    </section>
  );
}
export const muted = "text-[#62656b] [.ui-dark_&]:text-[#b4b6ba] [.ui-yellow_&]:text-[#5e5026]";

export function CardHead({ title, sub, right }: { title: string; sub?: string; right?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
      <div className="min-w-0">
        <h2 className="text-[22px] leading-[30px] font-bold tracking-[-0.01em]">{title}</h2>
        {sub && <p className={cn("text-[15px]", muted)}>{sub}</p>}
      </div>
      {right && <div className="flex flex-wrap items-center gap-x-5 gap-y-1">{right}</div>}
    </div>
  );
}

export function Btn({ tone = "dark", icon, className, children, ...go }: Go & { tone?: "dark" | "yellow"; icon?: IconName; className?: string; children: React.ReactNode; type?: "submit"; disabled?: boolean }) {
  return (
    <Act {...go} className={cn("ui-btn", tone === "yellow" && "ui-btn-yellow", className)}>
      {icon && <Icon name={icon} className="size-4" />}
      {children}
    </Act>
  );
}
/** Full-width main button at the foot of a side card, with one quiet way out. */
export function Foot({ children, cancel, cancelLabel = "Cancel" }: { children: React.ReactNode; cancel?: string | (() => void); cancelLabel?: string }) {
  return (
    <div className="mt-auto flex flex-col items-center gap-3 pt-4 [&>.ui-btn]:h-11 [&>.ui-btn]:w-full">
      {children}
      {cancel && (typeof cancel === "string" ? <TextLink href={cancel}>{cancelLabel}</TextLink> : <TextLink onClick={cancel}>{cancelLabel}</TextLink>)}
    </div>
  );
}
export function TextLink({ tone, className, children, ...go }: Go & { tone?: "red" | "yellow"; className?: string; children: React.ReactNode; disabled?: boolean; "aria-label"?: string }) {
  return (
    <Act {...go} className={cn("ui-link", tone === "red" && "text-[#b3301d]", tone === "yellow" && "text-[#fac02e]", className)}>
      {children}
    </Act>
  );
}
export function More({ children = "View more", className, ...go }: Go & { children?: React.ReactNode; className?: string }) {
  return (
    <Act {...go} className={cn("ui-more [.ui-dark_&]:text-[#fac02e]", className)}>
      {children}
      <Icon name="next" className="size-3" />
    </Act>
  );
}

/** Number card: label, value, note and a small picture on the right. */
export function Stat({ label, value, note, dark, href, visual, className }: { label: string; value: string; note?: string; dark?: boolean; href?: string; visual?: React.ReactNode; className?: string }) {
  return (
    <section className={cn("ui-card ui-kpi justify-between rounded-[20px]! p-[16px_18px]", href && "ui-kpi-go", dark && "ui-dark", className)}>
      {visual && <div className="ui-kpi-visual absolute top-3 right-[14px]">{visual}</div>}
      <h2 className="text-[15px] leading-5 font-bold">{label}</h2>
      <CountUp text={value} className="ui-kpi-num my-1 block text-[32px] leading-9 font-black tracking-[-0.03em] whitespace-nowrap" />
      <div className="flex items-end justify-between gap-2">
        <p className={cn("text-[14px] leading-5", muted)}>{note}</p>
        {href && <More href={href} />}
      </div>
      {/* Covers the card so a click anywhere opens it. "View more" stays the keyboard and screen reader link. */}
      {href && <Link href={href} aria-hidden tabIndex={-1} className="ui-kpi-hit" />}
    </section>
  );
}

const TRENDS = {
  up: ["M0 29C8 29 12 19 22 20C32 21 36 26 46 19C56 12 64 2 82 0", 43, 11],
  wave: ["M0 18C10 10 16 10 26 16C36 22 44 18 52 10C60 2 68 4 82 0", 38, 16],
  climb: ["M0 33C10 31 14 23 24 25C34 27 38 15 48 17C58 19 64 3 82 0", 45, 9],
} as const;
export function Trend({ shape = "up", color = "#fac02e", dark }: { shape?: keyof typeof TRENDS; color?: string; dark?: boolean }) {
  const id = useId();
  const [d, h, y] = TRENDS[shape];
  return (
    <svg width="92" height="54" viewBox="0 0 92 54" fill="none" aria-hidden>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor={color} stopOpacity={dark ? 0.45 : 0.32} />
        <stop offset="1" stopColor={color} stopOpacity="0" />
      </linearGradient>
      <g transform={`translate(2 ${y})`}>
        <path className="fx-fade" d={`${d}L82 ${h}L0 ${h}Z`} fill={`url(#${id})`} />
        <path className="fx-draw" pathLength={1} d={d} stroke={color} strokeWidth="3" strokeLinecap="round" />
        <path className="ui-kpi-glint" pathLength={1} d={d} stroke={dark || color !== "#26282c" ? "#fff3c9" : "#fac02e"} strokeWidth="3" strokeLinecap="round" />
        <circle className="ui-kpi-ring" cx="82" cy="0" r="4.5" fill={color} />
        <circle cx="82" cy="0" r="4.5" fill={dark ? "#fac02e" : "#fff"} stroke={dark ? "#fff" : color} strokeWidth="2.5" />
      </g>
    </svg>
  );
}

/* ───────── Pictures ───────── */

/** Product photo. Items someone added themselves have no photo, so they show initials. */
export function Thumb({ id, size = 40, className, name }: { id?: string; size?: number; className?: string; name?: string }) {
  const box = cn("shrink-0 rounded-[28%] object-cover", className);
  if (!id) return <span style={{ width: size, height: size, fontSize: size / 3 }} className={cn(box, "grid place-items-center bg-[#fdf0c8] font-bold text-[#8f600a]")}>{initialsOf(name ?? "?")}</span>;
  return <Image src={`/app/products/${id}.webp`} alt="" width={size * 2} height={size * 2} style={{ width: size, height: size }} className={box} />;
}
export function Person({ id, name, size = 38, ring }: { id?: string; name: string; size?: number; ring?: "yellow" | "grey" | "white" }) {
  const style = { width: size, height: size, ...(ring && { boxShadow: `0 0 0 ${size > 70 ? 5 : 3}px ${{ yellow: "#fac02e", grey: "#ddd5c4", white: "#fff" }[ring]}` }) };
  if (!id)
    return (
      <span style={{ ...style, fontSize: Math.max(11, size / 3.1) }} className="grid shrink-0 place-items-center rounded-full bg-[#f1efe8] font-bold text-[#22252a] [.ui-dark_&]:bg-[#2e3035] [.ui-dark_&]:text-white">
        {initialsOf(name)}
      </span>
    );
  return <Image src={`/app/people/${id}.webp`} alt="" width={size * 2} height={size * 2} style={style} className="shrink-0 rounded-full object-cover" />;
}
export const initialsOf = (name: string) =>
  name
    .replace(/[^A-Za-z .]/g, "")
    .split(/[ .]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("") || "?";
export function Faces({ ids, more }: { ids: string[]; more?: string }) {
  return (
    <div className="ui-faces flex -space-x-2">
      {ids.map((i) => (
        <Person key={i} id={i} name="" size={30} ring="white" />
      ))}
      {more && <span className="relative grid size-[30px] place-items-center rounded-full bg-[#fac02e] text-[13px] font-bold ring-3 ring-white">{more}</span>}
    </div>
  );
}

/** Picture + bold name + small line. Used in lists and as the first table cell. */
export function Who({ pic, title, sub, right, className }: { pic?: React.ReactNode; title: React.ReactNode; sub?: React.ReactNode; right?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("ui-who flex min-w-0 items-center gap-3", className)}>
      {pic}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[16px] leading-6 font-bold">{title}</span>
        {sub && <span className={cn("block truncate text-[14px] leading-5", muted)}>{sub}</span>}
      </span>
      {right}
    </div>
  );
}

/* ───────── Tables ───────── */

export type Tone = "red" | "green" | "yellow" | "grey" | "dark";
const DOTS: Record<Tone, string> = { red: "bg-[#d23b25]", green: "bg-[#1f9254]", yellow: "bg-[#fac02e]", grey: "bg-[#b9b6ad]", dark: "bg-[#17181a]" };
export function Status({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 text-[15px] font-semibold whitespace-nowrap">
      <i className={cn("size-2 shrink-0 rounded-full", DOTS[tone])} />
      {children}
    </span>
  );
}

export type TableRow = { key: string; href?: string; cells: React.ReactNode[] };
/** `cols` is a CSS grid template; "r:" in front of a heading right-aligns that column. */
export function Table({ cols, head, rows, min = 620, empty = "Nothing here yet.", rowMax = 72 }: { cols: string; head: string[]; rows: TableRow[]; min?: number; empty?: string; rowMax?: number }) {
  const router = useRouter();
  const right = head.map((h) => h.startsWith("r:"));
  return (
    <div className="ui-scroll mt-3 flex min-w-0 flex-1 flex-col overflow-x-auto">
      <div className="flex flex-1 flex-col" style={{ minWidth: min }} role="table">
        <div role="row" className="sticky top-0 z-1 grid shrink-0 items-center gap-3 rounded-[10px] bg-[#f4f4f2] px-3 py-1.5 text-[14px] text-[#62656b]" style={{ gridTemplateColumns: cols }}>
          {head.map((h, i) => (
            <span key={i} role="columnheader" className={cn(right[i] && "text-right")}>
              {h.replace("r:", "")}
            </span>
          ))}
        </div>
        {rows.map((r) => (
          <div
            key={r.key}
            role="row"
            className={cn("ui-row grid min-h-[44px] flex-1 items-center gap-3 px-3 text-[16px]", r.href && "ui-row-go")}
            style={{ gridTemplateColumns: cols, maxHeight: rowMax }}
            onClick={(e) => r.href && !(e.target as HTMLElement).closest("a,button") && router.push(r.href)}
          >
            {r.cells.map((c, i) => (
              <div key={i} role="cell" className={cn("min-w-0", right[i] && "text-right")}>
                {i === 0 && r.href ? <Link href={r.href}>{c}</Link> : c}
              </div>
            ))}
          </div>
        ))}
        {!rows.length && <p className="px-3 py-8 text-center text-[16px] text-[#62656b]">{empty}</p>}
      </div>
    </div>
  );
}

/** Splits rows into pages and gives the "Showing 8 of 214 bills" line under the table. */
export function usePager<T>(all: T[], size: number, noun: string) {
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(all.length / size));
  const cur = Math.min(page, pages - 1);
  const rows = all.slice(cur * size, cur * size + size);
  const foot = (
    <div className="mt-auto flex shrink-0 items-center justify-between px-3 pt-3 text-[14px] text-[#62656b]">
      <span>
        Showing {cur ? `${cur * size + 1} to ${cur * size + rows.length}` : rows.length} of {all.length} {noun}
      </span>
      {pages > 1 && (
        <span className="flex gap-4 text-[#17181a]">
          <TextLink disabled={cur === 0} onClick={() => setPage(cur - 1)}>Previous</TextLink>
          <TextLink disabled={cur === pages - 1} onClick={() => setPage(cur + 1)}>Next</TextLink>
        </span>
      )}
    </div>
  );
  return { rows, foot, reset: () => setPage(0) };
}

export function Tabs<T extends string>({ items, value, onChange, label }: { items: readonly T[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="flex max-w-full gap-x-5 overflow-x-auto max-sm:flex-wrap [scrollbar-width:none]">
      {items.map((t) => (
        <button
          key={t}
          type="button"
          role="tab"
          aria-selected={t === value}
          onClick={() => onChange(t)}
          className={cn("h-[30px] border-b-2 text-[15px] font-medium whitespace-nowrap transition-colors", t === value ? "border-[#fac02e] text-[#17181a]" : "border-transparent text-[#62656b] hover:text-[#17181a]")}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

/* ───────── Small marks ───────── */

export function Bar({ value, color = "#26282c", track = "#ecece8", className }: { value: number; color?: string; track?: string; className?: string }) {
  return (
    <div className={cn("h-1.5 w-full shrink-0 overflow-hidden rounded-[3px]", className)} style={{ background: track }}>
      <div className="fx-bar h-full rounded-[3px]" style={{ width: `${Math.max(0, Math.min(100, value))}%`, background: color }} />
    </div>
  );
}
export function Share({ parts, className }: { parts: { value: number; color: string }[]; className?: string }) {
  return (
    <div className={cn("flex h-[14px] shrink-0 gap-[3px]", className)}>
      {parts.map((p, i) => (
        <span key={i} className="fx-bar rounded-[5px]" style={{ flex: p.value, background: p.color }} />
      ))}
    </div>
  );
}
/** Column chart. The strongest column is yellow, the rest dark. */
export function Bars({ data, best, dim = "#26282c" }: { data: { label: string; value: number; text?: string }[]; best: number; dim?: string }) {
  const max = Math.max(...data.map((d) => d.value));
  return (
    <div className="flex min-h-[130px] flex-1 items-stretch gap-1.5 sm:gap-3">
      {data.map((d, i) => (
        <div key={d.label} className="group flex min-w-0 flex-1 flex-col items-center gap-2" title={`${d.label}: ${d.text ?? d.value}`}>
          <div className="flex w-full flex-1 flex-col items-center justify-end">
            {d.text && <span className={cn("mb-1.5 text-[12px] whitespace-nowrap sm:text-[14px]", i === best ? "font-bold" : muted)}>{d.text}</span>}
            <span
              className="fx-col w-full max-w-[72px] rounded-[7px] transition-[filter] group-hover:brightness-125"
              style={{ height: `${(d.value / max) * 82}%`, background: i === best ? "#fac02e" : dim, animationDelay: `${i * 0.04}s` }}
            />
          </div>
          <span className={cn("text-[14px] whitespace-nowrap", i === best ? "font-bold" : muted)}>{d.label}</span>
        </div>
      ))}
    </div>
  );
}
/** Label on the left, bold value on the right. */
export function Lines({ rows, className }: { rows: ([string, React.ReactNode] | [string, React.ReactNode, "yellow" | "red"])[]; className?: string }) {
  return (
    <dl className={cn("flex flex-col gap-[14px]", className)}>
      {rows.map(([k, v, t]) => (
        <div key={k} className="flex items-baseline justify-between gap-4 text-[15px]">
          <dt className={cn("shrink-0", muted)}>{k}</dt>
          <dd className={cn("min-w-0 text-right font-bold", t === "yellow" && "text-[#fac02e]", t === "red" && "text-[#b3301d]")}>{v}</dd>
        </div>
      ))}
    </dl>
  );
}
export function Fact({ value, label }: { value: string; label: string }) {
  return (
    <div className="min-w-0">
      <p className="truncate text-[20px] leading-7 font-extrabold">{value}</p>
      <p className={cn("truncate text-[14px]", muted)}>{label}</p>
    </div>
  );
}
/** What happened so far: yellow ticks, then a grey dot for what's next. */
export function Steps({ items }: { items: { title: string; sub: string; done?: boolean }[] }) {
  return (
    <ol className="flex flex-col">
      {items.map((s, i) => (
        <li key={s.title} className="relative flex gap-3 pb-5 last:pb-0">
          {i < items.length - 1 && <span className={cn("absolute top-[22px] bottom-0 left-[10px] w-0.5", items[i + 1].done !== false ? "bg-[#fac02e]" : "bg-[#e4e1d9] [.ui-dark_&]:bg-[#3a3d43]")} />}
          <span className={cn("grid size-[22px] shrink-0 place-items-center rounded-full", s.done !== false ? "bg-[#fac02e] text-[#17181a]" : "bg-[#e4e1d9] [.ui-dark_&]:bg-[#3a3d43]")}>
            {s.done !== false && <Icon name="check" className="size-3" />}
          </span>
          <span className="min-w-0">
            <span className="block text-[16px] leading-[25px] font-bold">{s.title}</span>
            <span className={cn("block text-[14px]", muted)}>{s.sub}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

/* ───────── Form pieces ───────── */

export function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <span className="text-[15px] font-medium">{label}</span>
      {children}
    </label>
  );
}
export function Input({ value, onChange, icon, prefix, suffix, digits, ...rest }: { value: string; onChange: (v: string) => void; icon?: IconName; prefix?: string; suffix?: string; digits?: boolean } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "prefix">) {
  return (
    <span className="ui-input">
      {prefix && <span>{prefix}</span>}
      <input {...rest} inputMode={digits ? "numeric" : rest.inputMode} value={value} onChange={(e) => onChange(digits ? e.target.value.replace(/[^0-9.]/g, "") : e.target.value)} />
      {suffix && <span className="shrink-0 text-[#62656b]">{suffix}</span>}
      {icon && <Icon name={icon} className="size-4 shrink-0 text-[#62656b]" />}
    </span>
  );
}
export function Select({ value, onChange, options, pic, label }: { value: string; onChange: (v: string) => void; options: readonly string[]; pic?: React.ReactNode; label?: string }) {
  return (
    <span className="ui-input relative">
      {pic}
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className="cursor-pointer truncate pr-6">
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      <Icon name="chevron" className="pointer-events-none absolute right-3.5 size-4" />
    </span>
  );
}
export function Notes({ value, onChange, placeholder, rows = 3, label }: { value: string; onChange: (v: string) => void; placeholder?: string; rows?: number; label?: string }) {
  return <textarea aria-label={label} rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className="ui-input placeholder:text-[#8a8c91]" />;
}
/** Row of pick-one pills. */
export function Choices<T extends string>({ options, value, onChange, label }: { options: readonly T[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2.5">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          role="radio"
          aria-checked={o === value}
          onClick={() => onChange(o)}
          className={cn("h-[46px] min-w-[96px] flex-1 rounded-[14px] border-[1.5px] border-transparent px-3 text-[16px] whitespace-nowrap transition-colors", o === value ? "bg-[#26282c] font-bold text-white" : "bg-[#f6f4ee] font-medium text-[#3d4046] hover:border-[#f3d27a]")}
        >
          {o}
        </button>
      ))}
    </div>
  );
}
/** One selectable line, e.g. a bill to pay. */
export function Pick({ on, onClick, title, sub, right }: { on: boolean; onClick: () => void; title: string; sub?: string; right?: string }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={cn("ui-tile flex w-full items-center gap-3 p-[12px_16px] text-left", on && "bg-[#ffefc0]!")}>
      <span className={cn("grid size-[22px] shrink-0 place-items-center rounded-full", on ? "bg-[#17181a] text-white" : "border-[1.5px] border-[#cfcabd] bg-white")}>{on && <Icon name="check" className="size-3" />}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[16px] font-bold">{title}</span>
        {sub && <span className={cn("block truncate text-[14px]", on ? "text-[#5e5026]" : "text-[#62656b]")}>{sub}</span>}
      </span>
      {right && <span className="text-[16px] font-bold">{right}</span>}
    </button>
  );
}
export function Stepper({ value, onChange, step = 1, label }: { value: number; onChange: (n: number) => void; step?: number; label: string }) {
  const btn = "grid h-full w-[30px] place-items-center rounded-[12px] transition-colors hover:bg-[#ffefc0] disabled:pointer-events-none disabled:opacity-35 [.ui-dark_&]:hover:bg-[#3e4147]";
  return (
    <span className="inline-flex h-[34px] w-[112px] items-center rounded-[12px] bg-[#f6f4ee] [.ui-dark_&]:bg-[#2a2c31]">
      <button type="button" aria-label={`Fewer ${label}`} disabled={!value} className={btn} onClick={() => onChange(Math.max(0, value - step))}>
        <Icon name="minus" className="size-3" />
      </button>
      <input
        aria-label={`How many ${label}`}
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange(Number(e.target.value.replace(/[^0-9]/g, "").slice(0, 5)) || 0)}
        className="w-0 min-w-0 flex-1 bg-transparent text-center text-[16px] font-bold outline-none"
      />
      <button type="button" aria-label={`More ${label}`} className={btn} onClick={() => onChange(value + step)}>
        <Icon name="plus" className="size-3" />
      </button>
    </span>
  );
}
export function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={cn("relative h-6 w-[42px] shrink-0 rounded-[12px] transition-colors", on ? "bg-[#fac02e] [.ui-yellow_&]:bg-[#17181a]" : "bg-[#dcd9d0] [.ui-dark_&]:bg-[#3e4147]")}>
      <span className={cn("absolute top-[3px] size-[18px] rounded-full bg-white shadow-sm transition-[left]", on ? "left-[21px]" : "left-[3px]")} />
    </button>
  );
}
export function SwitchRow({ title, sub, on, onChange }: { title: string; sub: string; on: boolean; onChange: (v: boolean) => void }) {
  return <Who title={title} sub={sub} right={<Switch on={on} onChange={onChange} label={title} />} />;
}
export function FormError({ children }: { children?: string }) {
  return children ? <p role="alert" className="text-[15px] font-semibold text-[#b3301d]">{children}</p> : null;
}

/* ───────── Short messages ───────── */

const ToastCtx = createContext<(msg: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [msg, setMsg] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const say = useCallback((m: string) => {
    setMsg(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(null), 2600);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  const value = useMemo(() => say, [say]);
  return (
    <ToastCtx.Provider value={value}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-8 z-70 flex justify-center px-4">
        {msg && <span className="fx-toast flex items-center gap-2.5 rounded-full bg-[#17181a] px-5 py-3 text-[16px] font-semibold text-white shadow-xl"><Icon name="check" className="size-4 text-[#fac02e]" />{msg}</span>}
      </div>
    </ToastCtx.Provider>
  );
}
