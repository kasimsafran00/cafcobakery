"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/components/ui/cn";
import { Icon, type IconName } from "./icons";
import { Page, PageHeader } from "./kit";

/*
 * Task screens opened from buttons on the owner screens, measured from the
 * "CAFCO flow / …" frames in Figma section 1086:3105: a 48px toolbar with a
 * 200px Back button, a 760 / 336 workspace (form card + yellow review card)
 * and a footer with 200px buttons, 24px apart, all under the usual header.
 */

/* ───────── Buttons ───────── */

type BtnProps = {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  primary?: boolean;
  icon?: IconName;
  className?: string;
  type?: "button" | "submit";
};

export function FlowButton({ children, href, onClick, primary, icon, className, type = "button" }: BtnProps) {
  const cls = cn(
    "fx-wiggle-hover flex h-12 w-full items-center justify-center gap-2 rounded-[8px] px-4 text-[14px] whitespace-nowrap text-[#202326] transition sm:w-[200px]",
    primary
      ? "bg-[#fac02e] font-bold shadow-[inset_0_-2px_20px_rgba(190,190,190,0.25),inset_0_2px_14px_rgba(190,190,190,0.25)] hover:brightness-[1.03]"
      : "border border-[#d6d9de] bg-white font-semibold hover:bg-[#f7f7fa]",
    className,
  );
  const inner = (
    <>
      {icon && <Icon name={icon} className="size-4" />}
      {children}
    </>
  );
  return href ? (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  ) : (
    <button type={type} onClick={onClick} className={cls}>
      {inner}
    </button>
  );
}

/* ───────── Page frame ───────── */

export function FlowPage({
  title,
  sub,
  search,
  back,
  backLabel = "Back",
  note,
  children,
  footer,
  onSubmit,
}: {
  title: string;
  sub: string;
  search: string;
  back: string;
  backLabel?: string;
  note?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  onSubmit?: () => void;
}) {
  const body = (
    <>
      <div className="flex flex-wrap items-center gap-4 lg:h-12">
        <FlowButton href={back} icon="chevron" className="[&_svg]:rotate-90">
          {backLabel}
        </FlowButton>
        {note && <p className="text-[11px] font-semibold tracking-[0.06em] text-[#4a4f57] uppercase">{note}</p>}
      </div>
      {children}
      {footer && <div className="flex flex-col-reverse gap-4 sm:flex-row sm:justify-end">{footer}</div>}
    </>
  );
  return (
    <Page>
      <PageHeader title={title} sub={sub} search={search} />
      {onSubmit ? (
        <form
          className="fx-stagger mt-6 flex flex-col gap-6 lg:mt-[22px]"
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit();
          }}
        >
          {body}
        </form>
      ) : (
        <div className="fx-stagger mt-6 flex flex-col gap-6 lg:mt-[22px]">{body}</div>
      )}
    </Page>
  );
}

/** Form card on the left, review card on the right (760 / 336 at 1440). */
export function Workspace({ children, full }: { children: React.ReactNode; full?: boolean }) {
  return <div className={cn("grid items-start gap-6", !full && "lg:grid-cols-[760fr_336fr]")}>{children}</div>;
}

export function FlowCard({ title, children, className }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("flex min-w-0 flex-col gap-4 rounded-[18px] border border-[#ece8e0] bg-white p-6", className)}>
      {title && <h2 className="text-[16px] font-bold text-[#202326]">{title}</h2>}
      {children}
    </section>
  );
}

/** The yellow "Review" / "Before you continue" card. */
export function ReviewCard({
  title = "Review",
  items = [],
  note,
}: {
  title?: string;
  items?: [string, React.ReactNode][];
  note?: React.ReactNode;
}) {
  return (
    <aside className={cn("flex flex-col gap-4 rounded-[18px] p-6", title === "Review" ? "border border-[#ece8e0] bg-white" : "bg-[linear-gradient(143deg,#ffe18c_0%,#fff7e3_100%)]")}>
      <h2 className="text-[16px] font-bold text-[#202326]">{title}</h2>
      {items.map(([k, v]) => (
        <div key={k} className="flex flex-col gap-4">
          <p className="text-[12px] text-[#747474]">{k}</p>
          <p className="text-[16px] font-bold text-[#202326] tabular-nums">{v}</p>
        </div>
      ))}
      {note && <p className="text-[14px] leading-[17px] text-[#2b2b2b]">{note}</p>}
    </aside>
  );
}

/* ───────── Fields ───────── */

export function FieldRow({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2">{children}</div>;
}

const inputCls =
  "h-12 w-full rounded-[10px] border border-[#dedbd3] bg-white px-[14px] text-[14px] text-[#2b2b2b] outline-none transition focus:border-[#fac02e] focus:ring-2 focus:ring-[#fac02e]/30";

export function Field({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <label className={cn("flex min-w-0 flex-col gap-1.5", wide && "sm:col-span-2")}>
      <span className="text-[13px] font-semibold text-[#202326]">{label}</span>
      {children}
    </label>
  );
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(inputCls, props.className)} />;
}

export function Select({
  value,
  onChange,
  options,
  name,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  name?: string;
}) {
  return (
    <span className="relative block">
      <select name={name} value={value} onChange={(e) => onChange(e.target.value)} className={cn(inputCls, "cursor-pointer appearance-none pr-10")}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      <Icon name="chevron" className="pointer-events-none absolute top-[14px] right-[14px] size-5 text-[#2b2b2b]" />
    </span>
  );
}

/** Three-column line as used for "Items to bill", "Stops to review" and the directories. */
export function Line({ cells, strong = [0], head, last }: { cells: React.ReactNode[]; strong?: number[]; head?: boolean; last?: boolean }) {
  return (
    <div
      className={cn(
        "grid items-center gap-4 py-2.5 text-[14px] text-[#202326]",
        cells.length === 4 ? "grid-cols-[1.2fr_1fr_1fr_auto]" : "grid-cols-3",
        !last && "border-b border-[#f0ede6]",
        head && "text-[#4a4f57]",
      )}
    >
      {cells.map((c, i) => (
        <span key={i} className={cn("min-w-0 truncate", strong.includes(i) && "font-bold")}>
          {c}
        </span>
      ))}
    </div>
  );
}

/** Small − / + quantity stepper for item lines. */
export function Qty({ value, onChange, unit, step = 1 }: { value: number; onChange: (n: number) => void; unit: string; step?: number }) {
  const b = "grid size-7 place-items-center rounded-[8px] border border-[#dedbd3] bg-white text-[#202326] hover:bg-[#fff4d2]";
  return (
    <span className="flex items-center gap-2">
      <button type="button" aria-label="Less" className={b} onClick={() => onChange(Math.max(0, value - step))}>
        <Icon name="minus" className="size-3.5" />
      </button>
      <span className="min-w-[64px] text-center tabular-nums">
        {value} {unit}
      </span>
      <button type="button" aria-label="More" className={b} onClick={() => onChange(value + step)}>
        <Icon name="plus" className="size-3.5" />
      </button>
    </span>
  );
}

/* ───────── Detail screens ───────── */

export function DetailCard({
  title,
  section,
  details,
  table,
  totals,
}: {
  title: string;
  section: string;
  details: [string, React.ReactNode][];
  table: { title: string; head: string[]; rows: React.ReactNode[][]; more?: React.ReactNode[] };
  totals: { label: string; value: React.ReactNode; big?: boolean }[];
}) {
  return (
    <section className="flex min-w-0 flex-col gap-4 rounded-[18px] border border-[#ece8e0] bg-white p-6">
      <h2 className="truncate text-[32px] font-bold text-[#202326]">{title}</h2>
      <p className="text-[14px] font-bold text-[#747474]">{section}</p>
      <dl className="grid grid-cols-2 gap-x-5 gap-y-4">
        {details.map(([k, v]) => (
          <div key={k} className="min-w-0">
            <dt className="text-[13px] font-medium text-[#4a4f57]">{k}</dt>
            <dd className="mt-0.5 truncate text-[15px] font-semibold text-[#171a1f]">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-2">
        <h3 className="mb-2.5 text-[16px] font-bold text-[#202326]">{table.title}</h3>
        <div className="grid grid-cols-[2fr_1fr_1fr_1fr] rounded-[8px] bg-[#f7f7fa] px-[14px] py-[9px] text-[13px] font-semibold text-[#4a4f57]">
          {table.head.map((h, i) => (
            <span key={h} className={cn(i === 3 && "text-right")}>
              {h}
            </span>
          ))}
        </div>
        {[...table.rows, ...(table.more ? [table.more] : [])].map((r, ri, all) => (
          <div key={ri} className={cn("grid grid-cols-[2fr_1fr_1fr_1fr] px-[14px] py-3 text-[14px] text-[#171a1f]", ri < all.length - 1 && "border-b border-[#ececec]")}>
            {r.map((c, i) => (
              <span key={i} className={cn("truncate", (i === 0 || i === 3) && "font-semibold", i === 3 && "text-right tabular-nums")}>
                {c}
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="flex flex-col items-end gap-2 border-t border-[#e4ded1] pt-[14px]">
        {totals.map((t) => (
          <p key={t.label} className="flex items-baseline gap-5">
            <span className={cn(t.big ? "text-[15px] font-semibold text-[#171a1f]" : "text-[14px] font-medium text-[#4a4f57]")}>{t.label}</span>
            <span className={cn("tabular-nums", t.big ? "text-[22px] font-bold text-[#171a1f]" : "text-[14px] font-semibold text-[#171a1f]")}>{t.value}</span>
          </p>
        ))}
      </div>
    </section>
  );
}

export function OverviewCard({ status, label, value }: { status: string; label: string; value: string }) {
  return (
    <aside className="flex flex-col gap-6 rounded-[18px] border border-[#ece8e0] bg-white p-6">
      <h2 className="text-[16px] font-bold text-[#202326]">Overview</h2>
      <div>
        <p className="text-[12px] text-[#747474]">Status</p>
        <p className="mt-6 text-[16px] font-bold text-[#202326] uppercase">{status}</p>
      </div>
      <div>
        <p className="text-[12px] text-[#747474]">{label}</p>
        <p className="mt-6 text-[32px] font-bold text-[#202326] tabular-nums">{value}</p>
      </div>
    </aside>
  );
}

/* ───────── Dialogs ───────── */

export function Dialog({
  open,
  onClose,
  children,
  width = 600,
  label,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  width?: number;
  label: string;
}) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#14171c]/45 p-4 backdrop-blur-[2px]" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onClick={(e) => e.stopPropagation()}
        className="fx-pop flex max-h-[92vh] w-full flex-col gap-6 overflow-y-auto rounded-[18px] bg-white p-6 shadow-[0_24px_60px_rgba(20,23,28,0.25)]"
        style={{ maxWidth: width }}
      >
        {children}
      </div>
    </div>
  );
}

/** Form dialog: Export records, Send payment reminder, Schedule report email. */
export function FormDialog({
  open,
  onClose,
  title,
  sub,
  children,
  action,
  onDone,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  sub: string;
  children: React.ReactNode;
  action: string;
  onDone: () => void;
}) {
  return (
    <Dialog open={open} onClose={onClose} label={title}>
      <form
        className="flex flex-col gap-6"
        onSubmit={(e) => {
          e.preventDefault();
          onDone();
        }}
      >
        <div>
          <h2 className="text-[28px] font-bold text-[#202326] sm:text-[32px]">{title}</h2>
          <p className="mt-2 text-[14px] font-semibold text-[#2b2b2b]">{sub}</p>
        </div>
        {children}
        <div className="flex flex-col-reverse gap-4 sm:flex-row sm:justify-end">
          <FlowButton onClick={onClose}>Cancel</FlowButton>
          <FlowButton primary type="submit">
            {action}
          </FlowButton>
        </div>
      </form>
    </Dialog>
  );
}

/** "Choose one" list, as used by the profile fields and the date range. */
export function OptionsDialog({
  open,
  onClose,
  title,
  sub = "Choose one.",
  options,
  value,
  onPick,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  sub?: string;
  options: string[];
  value?: string;
  onPick: (v: string) => void;
}) {
  return (
    <Dialog open={open} onClose={onClose} width={560} label={title}>
      <div className="flex flex-col gap-4">
        <div>
          <h2 className="text-[16px] font-bold text-[#202326]">{title}</h2>
          <p className="mt-2 text-[14px] font-semibold text-[#2b2b2b]">{sub}</p>
        </div>
        {options.map((o) => (
          <button
            key={o}
            type="button"
            onClick={() => onPick(o)}
            className={cn(
              "flex h-12 items-center justify-between rounded-[8px] border px-4 text-left text-[14px] font-semibold text-[#202326] transition hover:bg-[#fff4d2]",
              o === value ? "border-[#fac02e] bg-[#fffcf2]" : "border-[#d6d9de] bg-white",
            )}
          >
            {o}
            {o === value && <Icon name="check" className="size-4 text-[#97570f]" />}
          </button>
        ))}
        <FlowButton onClick={onClose} className="sm:w-full">
          Cancel
        </FlowButton>
      </div>
    </Dialog>
  );
}

/** "Changes saved" confirmation shown after every form. */
export function DoneDialog({ open, title, text, onDone }: { open: boolean; title: string; text: string; onDone: () => void }) {
  return (
    <Dialog open={open} onClose={onDone} width={560} label={title}>
      <div className="flex flex-col gap-4">
        <p className="text-[11px] font-semibold tracking-[0.08em] text-[#1a8547]">SAVED</p>
        <h2 className="text-[28px] font-bold text-[#202326] sm:text-[32px]">{title}</h2>
        <p className="text-[14px] font-semibold text-[#2b2b2b]">{text}</p>
        <FlowButton primary onClick={onDone}>
          Done
        </FlowButton>
      </div>
    </Dialog>
  );
}

/** Saves a form: shows the Completion dialog, then goes back to the list. */
export function useDone(back: string) {
  const router = useRouter();
  const [done, setDone] = useState<{ title: string; text: string } | null>(null);
  const dialog = <DoneDialog open={!!done} title={done?.title ?? ""} text={done?.text ?? ""} onDone={() => router.push(back)} />;
  return { finish: (title: string, text: string) => setDone({ title, text }), dialog };
}

/* ───────── Date range (header) ───────── */

export const RANGES = ["Nov 1, 2026 – Nov 30, 2026", "Dec 1, 2026 – Dec 8, 2026", "Dec 1, 2026 – Dec 31, 2026"];

/** Header date range: opens the "Choose date range" list and remembers the pick. */
export function DateRange({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const [range, setRange] = useState(RANGES[2]);
  useEffect(() => {
    const v = localStorage.getItem("cafco.range");
    if (v && RANGES.includes(v)) setRange(v);
  }, []);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Date range: ${range}. Change`}
        className={cn("inline-flex items-center gap-1.5 rounded-[8px] px-1.5 py-1 text-[12px] leading-[16.9px] font-semibold whitespace-pre text-[#1a1c21] hover:bg-white", className)}
      >
        <Icon name="calendar" className="size-4 shrink-0" />
        <span>{range}</span>
        <Icon name="chevron" className="size-3.5 shrink-0 opacity-70" />
      </button>
      <OptionsDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Choose date range"
        sub="Choose the period for your reports."
        options={RANGES}
        value={range}
        onPick={(v) => {
          setRange(v);
          localStorage.setItem("cafco.range", v);
          setOpen(false);
        }}
      />
    </>
  );
}
