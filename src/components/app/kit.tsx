"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useRef, useState } from "react";
import { cn } from "@/components/ui/cn";
import { CountUp } from "@/components/ui/CountUp";
import { DateRange } from "./flow";
import { Icon, type IconName } from "./icons";

/*
 * Shared pieces for the owner screens, measured from the final desktop designs
 * (Figma 1048:4946 and the "Desktop screens • final style" section 1086:3105).
 * On desktop every screen is a 1440 x 1024 canvas: dark 64px top bar, then a
 * rounded light panel (12px gap right and bottom). AppShell scales it to fit.
 */

/* ───────── Page frame ───────── */

export function Page({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-full w-full bg-[#22252a] leading-[normal] lg:flex lg:h-full lg:flex-col lg:pt-[64px]">
      <div className="fx-panel min-h-full bg-[#f5f3ef] px-5 pb-6 sm:px-8 lg:mr-[12px] lg:mb-[12px] lg:flex lg:min-h-0 lg:flex-1 lg:flex-col lg:rounded-[28px] lg:pt-[18px] lg:pr-[24px] lg:pb-[14px] lg:pl-[24px]">
        {children}
      </div>
    </div>
  );
}

/** Dark top bar (search, date range, bell) shared by every owner screen. */
export function TopBar({
  search,
  onSearch,
  className,
}: {
  search: string;
  onSearch?: (q: string) => void;
  className?: string;
}) {
  const toast = useToastContext();
  const onSettings = usePathname() === "/settings";
  return (
    <div className={cn("flex flex-wrap items-center gap-3 bg-[#22252a] py-3 lg:h-[64px] lg:flex-nowrap lg:py-0 lg:pr-[30px] lg:pl-[8px]", className)}>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (!onSearch) toast?.("Search is coming soon");
        }}
        className="flex h-[42px] w-full items-center gap-2.5 rounded-full border border-[#3a3e45] bg-[#2c3036] pr-1.5 pl-4 sm:w-[420px]"
      >
        <Image src="/dashboard/search.svg" alt="" width={16} height={16} className="opacity-70 invert" />
        <input
          aria-label={search}
          placeholder={search}
          onChange={onSearch ? (e) => onSearch(e.target.value) : undefined}
          className="min-w-0 flex-1 bg-transparent text-[14px] text-white outline-none placeholder:text-white/50"
          style={{ outline: "none" }}
        />
        <span className="grid size-[30px] place-items-center rounded-full bg-[#3a3e45] text-white/80" aria-hidden>
          <Icon name="filter" className="size-4" />
        </span>
      </form>
      <span className="lg:ml-auto [&>button]:rounded-full [&>button]:border [&>button]:border-[#3a3e45] [&>button]:bg-[#2c3036] [&>button]:!gap-2 [&>button]:!px-4 [&>button]:!py-2.5 [&>button]:!text-[13px] [&>button]:!text-white [&>button:hover]:!bg-[#353a41] [&_svg]:text-[#fac02e] [&_svg:last-child]:!text-white">
        <DateRange />
      </span>
      <span className="relative after:pointer-events-none after:absolute after:top-[9px] after:right-[10px] after:size-[8px] after:rounded-full after:bg-[#fac02e] [&_img]:[filter:brightness(0)_invert(1)] [&>a]:!size-[40px] [&>a]:!rounded-full [&>a]:!border [&>a]:!border-[#3a3e45] [&>a]:!bg-[#2c3036] [&>a:hover]:!bg-[#353a41] [&>a[aria-current=page]]:!border-[#fac02e]">
        <Bell />
      </span>
      <Link
        href="/settings"
        aria-label="Settings"
        aria-current={onSettings ? "page" : undefined}
        className={cn(
          "grid size-[40px] shrink-0 place-items-center rounded-full border",
          onSettings ? "border-[#fac02e] bg-[#fac02e] text-[#171a1f]" : "border-[#3a3e45] bg-[#2c3036] text-white hover:bg-[#353a41]",
        )}
      >
        <Icon name="settings" className="size-[19px]" />
      </Link>
    </div>
  );
}

export function PageHeader({
  title,
  sub,
  search,
  onSearch,
}: {
  title: string;
  sub: React.ReactNode;
  search: string;
  onSearch?: (q: string) => void;
}) {
  return (
    <>
      <TopBar search={search} onSearch={onSearch} className="fx-keep -mx-5 sm:-mx-8 lg:absolute lg:inset-x-0 lg:top-0 lg:mx-0" />
      <header className="mt-6 lg:mt-0 lg:h-[48px] lg:shrink-0">
        <h1 className="text-[26px] leading-none font-bold whitespace-nowrap text-[#14171c] lg:text-[28px]">{title}</h1>
        <p className="mt-1.5 text-[15px] font-medium whitespace-nowrap text-[#4a4f57]">{sub}</p>
      </header>
    </>
  );
}

/** Bell button: opens Notifications, shows the unread dot while there are unread ones. */
export function Bell({ className }: { className?: string }) {
  const pathname = usePathname();
  const on = pathname === "/notifications";
  return (
    <Link
      href="/notifications"
      aria-label="Notifications"
      aria-current={on ? "page" : undefined}
      className={cn("relative grid size-9 shrink-0 place-items-center rounded-[12px]", on ? "bg-[#fac02e]" : "bg-white hover:bg-[#f7f7fa]", className)}
    >
      <Image src="/dashboard/bell.svg" alt="" width={20.091} height={24.486} />
    </Link>
  );
}

/** The 884px main area under the header: toolbar, KPI row and body. */
export function Main({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("fx-stagger mt-6 flex flex-col gap-4 lg:mt-[14px] lg:min-h-0 lg:flex-1", className)}>{children}</div>;
}

export function Toolbar({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap items-center gap-2.5 lg:h-[41px] lg:flex-nowrap">{children}</div>;
}

/** Split body: wide card on the left, side column on the right (752 / 352 at 1440). */
export function Body({ children, ratio = "752fr_352fr" }: { children: React.ReactNode; ratio?: string }) {
  return (
    <div
      className={cn(
        "fx-stagger grid gap-4 lg:min-h-0 lg:flex-1",
        ratio === "752fr_352fr" && "lg:grid-cols-[752fr_352fr]",
        ratio === "325fr_779fr" && "lg:grid-cols-[325fr_779fr]",
      )}
    >
      {children}
    </div>
  );
}

export function Side({ children }: { children: React.ReactNode }) {
  return <div className="fx-stagger flex flex-col gap-4 lg:min-h-0">{children}</div>;
}

/* ───────── Tabs and buttons ───────── */

export type TabItem<T extends string> = { id: T; label: string; count?: number | string };

export function Tabs<T extends string>({
  items,
  value,
  onChange,
  label,
}: {
  items: TabItem<T>[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div className="flex flex-wrap gap-2" role="tablist" aria-label={label}>
      {items.map((t) => {
        const on = t.id === value;
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(t.id)}
            className={cn(
              "flex items-center gap-1.5 rounded-full px-[14px] py-2 text-[13px] font-semibold whitespace-nowrap transition-colors",
              on ? "fx-pop bg-[#22252a] text-white shadow-[0_6px_14px_rgba(34,37,42,0.22)]" : "border border-[#cfcfcf] bg-white text-[#171a1f] hover:border-[#22252a] hover:bg-[#f7f7fa]",
            )}
          >
            {t.label}
            {t.count !== undefined && (
              <span className={cn("text-[11px]", on ? "text-[#fac02e]" : "text-[#9a9ea6]")}>{t.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function Spacer() {
  return <div className="hidden h-px flex-1 lg:block" />;
}

export function Button({
  icon,
  children,
  onClick,
  href,
  variant = "outline",
  className,
}: {
  icon?: IconName;
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  variant?: "outline" | "primary" | "dark";
  className?: string;
}) {
  const cls = cn(
    "fx-wiggle-hover flex items-center justify-center gap-2 rounded-[12px] px-4 py-[11px] text-[14px] font-bold whitespace-nowrap text-[#171a1f] hover:shadow-[0_6px_16px_rgba(31,38,51,0.12)]",
    variant === "outline" && "border border-[#cfcfcf] bg-white hover:bg-[#f7f7fa]",
    variant === "primary" && "bg-[#fac02e] shadow-[0px_4px_12px_0px_rgba(242,178,26,0.25)] hover:brightness-[1.03]",
    variant === "dark" && "bg-[#22252a] text-white hover:bg-[#2f3238]",
    className,
  );
  const inner = (
    <>
      {icon && <Icon name={icon} className="fx-wiggle size-4" />}
      {children}
    </>
  );
  return href ? (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={cls}>
      {inner}
    </button>
  );
}

/* ───────── KPI cards ───────── */

export function Kpis({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("fx-stagger grid gap-[14px] sm:grid-cols-2 lg:h-[120px] lg:grid-cols-4", className)}>{children}</div>;
}

export function Kpi({
  label,
  value,
  chip,
  chipTone = "green",
  sub,
  className,
}: {
  label: string;
  value: string;
  chip?: string;
  chipTone?: Tone;
  sub: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col justify-center gap-2 rounded-[16px] border border-[#ece8e0] bg-white p-[18px] transition-[box-shadow,border-color,translate] duration-300 hover:-translate-y-0.5 hover:border-[#f3d98a] hover:shadow-[0px_10px_24px_0px_rgba(31,38,51,0.10)]",
        className,
      )}
    >
      <p className="text-[14px] font-medium whitespace-nowrap text-[#797d8c]">{label}</p>
      <div className="flex items-center gap-2.5">
        <p className="text-[28px] font-bold whitespace-nowrap text-[#04103b] tabular-nums"><CountUp text={value} /></p>
        {chip && <Chip tone={chipTone} size="md">{chip}</Chip>}
      </div>
      <p className="truncate text-[12px] font-medium text-[#6b707a]">{sub}</p>
    </div>
  );
}

/* ───────── Chips ───────── */

export type Tone = "green" | "amber" | "red" | "blue" | "gray";

const TONE: Record<Tone, string> = {
  green: "bg-[#e7f6ee] text-[#1a8547]",
  amber: "bg-[#fff1d6] text-[#9e6105]",
  red: "bg-[#fde8e7] text-[#c71f1a]",
  blue: "bg-[#e8effd] text-[#2f5bd3]",
  gray: "bg-[#f0f0f0] text-[#5d6168]",
};

export function Chip({ tone, children, size = "sm" }: { tone: Tone; children: React.ReactNode; size?: "sm" | "md" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-[11px] py-[5px] font-semibold whitespace-nowrap",
        size === "sm" ? "text-[10px]" : "text-[11px]",
        TONE[tone],
        tone === "green" && size === "md" && "text-[#1f8c5e]",
      )}
    >
      {children}
    </span>
  );
}

/* ───────── Cards ───────── */

export function Card({
  children,
  className,
  tone = "white",
}: {
  children: React.ReactNode;
  className?: string;
  tone?: "white" | "cream" | "highlight";
}) {
  return (
    <section
      className={cn(
        "flex min-h-0 flex-col gap-3 overflow-hidden rounded-[18px] border px-[22px] py-5",
        tone === "cream" ? "border-[#f0e0ba] bg-[#fffcf2]" : tone === "highlight" ? "border-transparent bg-[linear-gradient(143deg,#ffe18c_0%,#fff7e3_100%)]" : "border-[#ece8e0] bg-white",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function CardHeader({
  title,
  sub,
  icon,
  action,
}: {
  title: string;
  sub?: React.ReactNode;
  icon?: IconName;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3">
      {icon && (
        <span className="grid size-[30px] shrink-0 place-items-center rounded-[8px] bg-[#e8effd] text-[#2f5bd3]">
          <Icon name={icon} className="size-[18px]" />
        </span>
      )}
      <div className="min-w-0">
        <h2 className="text-[19px] font-bold whitespace-nowrap text-[#171a1f]">{title}</h2>
        {sub && <p className="mt-1 text-[12px] font-medium whitespace-nowrap text-[#6b707a]">{sub}</p>}
      </div>
      <div className="flex-1" />
      {action}
    </div>
  );
}

export function TextLink({ children, href, onClick }: { children: React.ReactNode; href?: string; onClick?: () => void }) {
  const cls = "text-[12px] font-semibold whitespace-nowrap text-[#171a1f] underline hover:text-[#97570f]";
  return href ? (
    <Link href={href} className={cls}>
      {children}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={cls}>
      {children}
    </button>
  );
}

/* ───────── Table ───────── */

export type Col = { label: string; className?: string; align?: "left" | "right" | "center" };

/** Table with the design's grey header bar; `cols` is a CSS grid template. */
export function Table({
  cols,
  head,
  children,
}: {
  cols: string;
  head: Col[];
  children: React.ReactNode;
}) {
  return (
    <div className="-mx-1 overflow-x-auto px-1 lg:mx-0 lg:overflow-visible lg:px-0">
      <div className="min-w-[640px] lg:min-w-0" style={{ ["--cols" as string]: cols }}>
        <div className="grid grid-cols-(--cols) items-center gap-x-2 rounded-[10px] bg-[#f5f5f5] px-[14px] py-2.5 text-[12px] font-semibold text-[#171a1f]">
          {head.map((h) => (
            <span key={h.label} className={cn("whitespace-nowrap", align(h.align))}>
              {h.label}
            </span>
          ))}
        </div>
        <div className="flex flex-col">{children}</div>
      </div>
    </div>
  );
}

export function Row({
  children,
  highlight,
  onClick,
  last,
  className,
}: {
  children: React.ReactNode;
  highlight?: boolean;
  onClick?: () => void;
  last?: boolean;
  className?: string;
}) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "grid grid-cols-(--cols) items-center gap-x-2 whitespace-nowrap px-[14px] py-[11px] text-[13.5px] font-medium text-[#303030]",
        highlight ? "rounded-[10px] bg-[#fffcf2]" : !last && "border-b border-[#ededed]",
        onClick && "cursor-pointer hover:bg-[#fffcf2]",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function align(a?: "left" | "right" | "center") {
  return a === "right" ? "text-right justify-self-end" : a === "center" ? "text-center justify-self-center" : "";
}

/** Name with a second line, as used in customer / staff rows. */
export function Stack({ title, sub, strong = true }: { title: string; sub?: string; strong?: boolean }) {
  return (
    <span className="flex min-w-0 flex-col gap-[3px]">
      <span className={cn("truncate text-[13.5px]", strong ? "font-semibold text-[#171a1f]" : "font-medium text-[#303030]")}>{title}</span>
      {sub && <span className="truncate text-[11.5px] font-medium text-[#6b707a]">{sub}</span>}
    </span>
  );
}

export function Avatar({ text, size = 36 }: { text: string; size?: number }) {
  return (
    <span
      className="grid shrink-0 place-items-center rounded-full bg-[#fff6dd] text-[12.5px] font-bold text-[#9e6105]"
      style={{ width: size, height: size }}
    >
      {text}
    </span>
  );
}

/** Initials as the designs show them: two words give their first letters, one word gives its first two. */
const NAMED: Record<string, string> = { "Arun Kumar": "AR", "Ravi Menon": "RV", "Sajid P.": "SJ", Arun: "AR", Ravi: "RV", Sajid: "SJ", "Joseph O.": "JO", "Fathima T.": "FT" };
export function initialsOf(name: string) {
  if (NAMED[name]) return NAMED[name];
  const p = name.replace(/[^A-Za-z .]/g, "").split(/[\s.]+/).filter(Boolean);
  return ((p[0]?.[0] ?? "") + (p[1]?.[0] ?? p[0]?.[1] ?? "")).toUpperCase();
}

/* ───────── Pagination ───────── */

export function Pagination({
  page,
  pages,
  onPage,
  label,
}: {
  page: number;
  pages: number;
  onPage: (p: number) => void;
  label: string;
}) {
  const btn = (content: React.ReactNode, p: number, on = false, aria?: string) => (
    <button
      key={aria ?? String(content)}
      type="button"
      aria-label={aria}
      aria-current={on ? "page" : undefined}
      disabled={p < 1 || p > pages}
      onClick={() => onPage(p)}
      className={cn(
        "min-w-[29px] rounded-[8px] px-2.5 py-1.5 text-[12px] font-semibold disabled:opacity-40",
        on ? "bg-[#22252a] text-white" : "border border-[#cfcfcf] bg-white text-[#171a1f] hover:bg-[#f7f7fa]",
      )}
    >
      {content}
    </button>
  );
  const nums = Array.from({ length: Math.min(3, pages) }, (_, i) => i + 1);
  return (
    <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
      <p className="text-[12px] font-medium text-[#6b707a]">{label}</p>
      <div className="flex-1" />
      {btn("‹", page - 1, false, "Previous page")}
      {nums.map((n) => btn(n, n, n === page))}
      {pages > 3 && btn(page > 3 ? page : "…", page > 3 ? page : 4, page > 3, page > 3 ? undefined : "More pages")}
      {btn("›", page + 1, false, "Next page")}
    </div>
  );
}

/* ───────── Toast ───────── */

const ToastContext = createContext<((t: string) => void) | null>(null);
export const useToastContext = () => useContext(ToastContext);

/** Provides `useToast()` to a screen and renders the toast. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<string | null>(null);
  const [stamp, setStamp] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const say = useCallback((t: string) => {
    setToast(t);
    setStamp((n) => n + 1);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2600);
  }, []);
  return (
    <ToastContext.Provider value={say}>
      {children}
      {toast && (
        <div key={toast + stamp} role="status" className="fx-toast fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-xl bg-[#22252a] px-4 py-2.5 text-sm text-white shadow-lg">
          <span className="fx-spin-in grid size-5 place-items-center rounded-full bg-[#fac02e] text-[11px] font-bold text-[#22252a]">✓</span>
          {toast}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext) ?? (() => {});
}
