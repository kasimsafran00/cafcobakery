"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/components/ui/cn";
import { CUSTOMERS, DUES, TODAY, findShop, rs } from "@/lib/demo/app";
import { Btn, Choices, Field, Input, Notes, Person, Select, TextLink, Who, useToast } from "./kit";
import { Icon } from "./icons";

/* Pop-ups of the owner app (Figma section "11 Pop-ups", 1564:7363). */

type Base = { open: boolean; onClose: () => void };

/** Drawn at the app root, so moving cards can't trap it. Escape or a click outside closes it. */
export function Dialog({ open, onClose, children, width = 560, label }: Base & { children: React.ReactNode; width?: number; label: string }) {
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close.current();
      if (e.key !== "Tab" || !box.current) return;
      const all = [...box.current.querySelectorAll<HTMLElement>("button:not(:disabled), a[href], input, select, textarea")];
      const first = all[0], last = all[all.length - 1];
      if (e.shiftKey ? document.activeElement === first || document.activeElement === box.current : document.activeElement === last) {
        e.preventDefault(); e.stopPropagation();
        (e.shiftKey ? last : first)?.focus();
      }
    };
    box.current?.focus();
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      before?.focus?.();
    };
  }, [open]);
  if (!open) return null;
  return createPortal(
    <div className="ui-overlay fixed inset-0 z-60 flex items-center justify-center bg-[#17181a]/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={box} tabIndex={-1} role="dialog" aria-modal aria-label={label} className="fx-pop ui-scroll max-h-full w-full rounded-[26px] bg-white p-[26px_28px] shadow-2xl outline-none!" style={{ maxWidth: width }}>
        {children}
      </div>
    </div>,
    document.getElementById("app-root") ?? document.body,
  );
}

export function FormDialog({ title, sub, action, onDone, children, width, ...b }: Base & { title: string; sub?: string; action: string; onDone: () => void; children: React.ReactNode; width?: number }) {
  return (
    <Dialog {...b} label={title} width={width}>
      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          // A pop-up opened from a form page must not send that page's form too.
          e.stopPropagation();
          onDone();
        }}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-[22px] leading-7 font-bold tracking-[-0.01em]">{title}</h2>
            {sub && <p className="mt-1 text-[14px] text-[#62656b]">{sub}</p>}
          </div>
          <button type="button" aria-label="Close" onClick={b.onClose} className="grid size-9 shrink-0 place-items-center rounded-full bg-[#f6f4ee] transition-colors hover:bg-[#ffefc0]">
            <Icon name="close" className="size-4" />
          </button>
        </div>
        {children}
        <div className="flex items-center gap-6">
          <Btn type="submit" className="h-11 px-7">{action}</Btn>
          <TextLink onClick={b.onClose}>Cancel</TextLink>
        </div>
      </form>
    </Dialog>
  );
}

/** "Are you sure?" The safe choice is always there as a plain link. */
export function Confirm({ title, text, yes, no, onYes, width = 480, ...b }: Base & { title: string; text: string; yes: string; no: string; onYes: () => void; width?: number }) {
  return (
    <Dialog {...b} label={title} width={width}>
      <h2 className="text-[22px] leading-7 font-bold">{title}</h2>
      <p className="mt-2 mb-6 text-[14px] leading-5 text-[#62656b]">{text}</p>
      <div className="flex items-center gap-6">
        <Btn onClick={() => { b.onClose(); onYes(); }} className="h-11 px-7">{yes}</Btn>
        <TextLink onClick={b.onClose}>{no}</TextLink>
      </div>
    </Dialog>
  );
}

/** Success message after a save; the button goes back to the list. */
export function useDone(back: string, backLabel: string) {
  const router = useRouter();
  const [done, setDone] = useState<{ title: string; text: string } | null>(null);
  const go = () => router.push(back);
  const dialog = (
    <Dialog open={!!done} onClose={go} label={done?.title ?? ""} width={420}>
      <div className="flex flex-col items-center text-center">
        <span className="fx-pop grid size-[84px] place-items-center rounded-full bg-[#ffefc0]">
          <span className="grid size-[52px] place-items-center rounded-full bg-[#fac02e]">
            <Icon name="check" className="size-6" />
          </span>
        </span>
        <h2 className="mt-5 text-[24px] leading-8 font-bold tracking-[-0.01em]">{done?.title}</h2>
        <p className="mt-1.5 text-[14px] leading-5 text-[#62656b]">{done?.text}</p>
        <Btn onClick={go} className="mt-6 h-11 w-full">{backLabel}</Btn>
      </div>
    </Dialog>
  );
  return { finish: (title: string, text: string) => setDone({ title, text }), dialog };
}

/* ───────── Shared pop-ups ───────── */

/** Pass a shop name to open it, null to close. */
export function ReminderDialog({ shop, onClose, onSent }: { shop: string | null; onClose: () => void; onSent?: (shop: string) => void }) {
  const say = useToast();
  const [by, setBy] = useState<"WhatsApp" | "SMS" | "Call">("WhatsApp");
  const [edited, setEdited] = useState<Record<string, string>>({});
  const c = findShop(shop ?? "");
  const d = DUES.find((x) => x.shop === shop);
  const amount = rs(d?.amount ?? c?.owes ?? 0);
  const text = edited[shop ?? ""] ?? `Hello ${c?.owner.split(" ")[0] ?? "there"}, ${amount} is ${(d?.when ?? "due now").toLowerCase()}. Please pay ${d?.group === "Late" ? "today " : ""}by UPI to cafco@upi. Thank you, CAFCO.`;
  return (
    <FormDialog
      open={!!shop}
      onClose={onClose}
      title={by === "Call" ? "Call about a payment" : "Send reminder"}
      sub="A polite message helps you get paid sooner"
      action={by === "Call" ? "Call now" : "Send reminder"}
      onDone={() => {
        if (by === "Call") window.location.href = `tel:${c?.phone.replace(/\s/g, "")}`;
        else say(`Reminder sent to ${shop}`);
        onSent?.(shop!);
        onClose();
      }}
    >
      <Who className="ui-tile p-3.5" pic={<Person id={c?.photo} name={shop ?? ""} size={46} />} title={shop} sub={`${c?.owner}, ${d?.when.toLowerCase() ?? ""}`} right={<b className="text-[16px]">{amount}</b>} />
      <div className="flex flex-col gap-1.5">
        <span className="text-[13px] font-medium">Send by</span>
        <Choices label="Send by" options={["WhatsApp", "SMS", "Call"] as const} value={by} onChange={setBy} />
      </div>
      {by !== "Call" && (
        <Field label="Message">
          <Notes value={text} onChange={(v) => setEdited({ ...edited, [shop!]: v })} />
        </Field>
      )}
      {by === "Call" && <p className="text-[14px]">Phone <b>{c?.phone}</b></p>}
    </FormDialog>
  );
}

/** Download a list: Excel saves a real .csv file, PDF opens the print sheet. */
export function DownloadDialog({ what, rows, ...b }: Base & { what: string; rows: (string | number)[][] }) {
  const say = useToast();
  const [as, setAs] = useState<"Excel" | "PDF">("Excel");
  const [from, setFrom] = useState("2026-12-18");
  const [to, setTo] = useState(TODAY);
  return (
    <FormDialog
      {...b}
      title="Download"
      sub={`Save ${what} to this computer`}
      action={`Download ${as}`}
      onDone={() => {
        b.onClose();
        if (as === "PDF") return void setTimeout(() => window.print(), 80);
        const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
        const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" }));
        Object.assign(document.createElement("a"), { href: url, download: `cafco-${what.replace(/\W+/g, "-")}.csv` }).click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        say("Download started");
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {([["Excel", "Best for your accountant"], ["PDF", "Best for printing"]] as const).map(([k, note]) => (
          <button key={k} type="button" aria-pressed={as === k} onClick={() => setAs(k)} className={cn("ui-tile p-4 text-left", as === k && "border-[#26282c]! bg-[#ffefc0]!")}>
            <span className="block text-[15px] font-bold">{k}</span>
            <span className="text-[12px] text-[#62656b]">{note}</span>
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="From"><Input type="date" value={from} max={to} onChange={setFrom} /></Field>
        <Field label="To"><Input type="date" value={to} min={from} onChange={setTo} /></Field>
      </div>
    </FormDialog>
  );
}

export function EmailReportDialog({ report = "Sales", ...b }: Base & { report?: string }) {
  const say = useToast();
  const [f, setF] = useState({ report, to: "ameen@cafco.in", often: "Every week", day: "Monday", time: "9:00 AM" });
  return (
    <FormDialog {...b} title="Email a report" sub="We send it for you, so you don't have to remember" action="Save" onDone={() => { b.onClose(); say(`${f.report} report will go to ${f.to}`); }}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Report"><Select value={f.report} onChange={(v) => setF({ ...f, report: v })} options={["Sales", "GST", "Stock count", "Who needs to pay", "Supplier payments"]} /></Field>
        <Field label="Send to"><Input type="email" required value={f.to} onChange={(v) => setF({ ...f, to: v })} /></Field>
        <Field label="How often" className="sm:col-span-2"><Choices label="How often" options={["Every day", "Every week", "Every month"] as const} value={f.often as "Every day"} onChange={(v) => setF({ ...f, often: v })} /></Field>
        {f.often === "Every week" && <Field label="Day"><Select value={f.day} onChange={(v) => setF({ ...f, day: v })} options={["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]} /></Field>}
        <Field label="Time"><Select value={f.time} onChange={(v) => setF({ ...f, time: v })} options={["7:00 AM", "9:00 AM", "6:00 PM", "9:00 PM"]} /></Field>
      </div>
    </FormDialog>
  );
}

/** Pick a shop from a searchable list. */
export function ShopDialog({ value, onPick, ...b }: Base & { value: string; onPick: (name: string) => void }) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(value);
  const list = CUSTOMERS.filter((c) => `${c.name} ${c.owner} ${c.area}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <FormDialog {...b} title="Choose a shop" sub="Who is this for?" action={`Choose ${sel}`} onDone={() => { onPick(sel); b.onClose(); setQ(""); }}>
      <Input value={q} onChange={setQ} placeholder="Search shops" icon="search" aria-label="Search shops" />
      <div className="ui-scroll -mx-2 flex h-[300px] flex-col">
        {list.map((c) => (
          <button key={c.name} type="button" aria-pressed={sel === c.name} onClick={() => setSel(c.name)} className={cn("ui-row ui-row-go shrink-0 px-3 py-2 text-left", sel === c.name && "bg-[#ffefc0]!")}>
            <Who pic={<Person id={c.photo} name={c.name} size={36} />} title={c.name} sub={`${c.type}, ${c.area}`} right={c.owes ? <span className="text-[12px] text-[#62656b]">Owes {rs(c.owes)}</span> : undefined} />
          </button>
        ))}
        {!list.length && <p className="p-4 text-center text-[14px] text-[#62656b]">No shops match.</p>}
      </div>
    </FormDialog>
  );
}

export function TimeDialog({ shop, onPick, ...b }: Base & { shop: string; onPick: (time: string) => void }) {
  const [t, setT] = useState("12:30 PM");
  const all = [["12:30 PM", "What they asked for"], ["1:30 PM", "Arun is free then"], ["Tomorrow, 6:30 AM", "First stop of the day"]];
  return (
    <FormDialog {...b} width={480} title="Change time" sub={`When should ${shop} get the delivery?`} action="Change time" onDone={() => { onPick(t); b.onClose(); }}>
      <div className="flex flex-col gap-2.5">
        {all.map(([k, note]) => (
          <button key={k} type="button" aria-pressed={t === k} onClick={() => setT(k)} className={cn("ui-tile p-[12px_16px] text-left", t === k && "border-[#26282c]! bg-[#ffefc0]!")}>
            <span className="block text-[15px] font-bold">{k}</span>
            <span className="text-[12px] text-[#62656b]">{note}</span>
          </button>
        ))}
      </div>
    </FormDialog>
  );
}
