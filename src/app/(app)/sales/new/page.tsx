"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/app/icons";
import { Field, FieldRow, FlowButton, FlowCard, FlowPage, Line, Qty, ReviewCard, Select, TextInput, Workspace, useDone } from "@/components/app/flow";
import { PRICE_LIST, rupees } from "@/lib/demo/flows";
import { CUSTOMERS } from "@/lib/demo/screens";

/** New bill (Figma "CAFCO flow / New bill" 1220:3737). */
function NewBill() {
  const params = useSearchParams();
  const first = CUSTOMERS.find((c) => c.name === params.get("customer"))?.name ?? "Hotel Paragon";
  const [customer, setCustomer] = useState(first);
  const [date, setDate] = useState("2026-12-08");
  const [terms, setTerms] = useState("15 days credit");
  const [status, setStatus] = useState("Due");
  const [qty, setQty] = useState<Record<string, number>>({ "Milk Bread": 60, Bun: 40, "Cake (Assorted)": 2 });
  const [order, setOrder] = useState<string[]>(["Milk Bread", "Bun", "Cake (Assorted)"]);
  const [error, setError] = useState<string | null>(null);
  const lines = order.map((n) => PRICE_LIST.find((p) => p.name === n)!).filter(Boolean);
  const total = lines.reduce((s, p) => s + p.rate * (qty[p.name] ?? 0), 0);
  const { finish, dialog } = useDone("/sales");

  function add(name: string) {
    const p = PRICE_LIST.find((x) => x.name === name);
    if (!p) return;
    setError(null);
    if (!order.includes(name)) setOrder((o) => [...o, name]);
    setQty((q) => ({ ...q, [name]: q[name] || (p.unit === "kg" ? 1 : p.unit === "packs" ? 5 : 10) }));
  }
  function remove(name: string) {
    setOrder((o) => o.filter((n) => n !== name));
    setQty((q) => {
      const next = { ...q };
      delete next[name];
      return next;
    });
  }

  return (
    <FlowPage
      title="New bill"
      sub="Bill a customer for today's delivery"
      search="Search bill no, customer, product..."
      back="/sales"
      onSubmit={() => (total > 0 ? finish("Bill created", `${rupees(total)} billed to ${customer}, saved as ${status}.`) : setError("Add at least one product to the bill."))}
      footer={
        <>
          <FlowButton href="/sales">Cancel</FlowButton>
          <FlowButton primary type="submit">
            Create bill
          </FlowButton>
        </>
      }
    >
      <Workspace>
        <FlowCard title="Customer & billing">
          <FieldRow>
            <Field label="Customer">
              <Select value={customer} onChange={setCustomer} options={CUSTOMERS.map((c) => c.name)} />
            </Field>
            <Field label="Invoice date">
              <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </Field>
          </FieldRow>
          <FieldRow>
            <Field label="Payment terms">
              <Select value={terms} onChange={setTerms} options={["15 days credit", "7 days credit", "Pay on delivery"]} />
            </Field>
            <Field label="Payment status">
              <Select value={status} onChange={setStatus} options={["Due", "Paid"]} />
            </Field>
          </FieldRow>
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-[16px] font-bold text-[#202326]">Items to bill</h2>
            <span className="text-[13px] text-[#4a4f57]">
              {lines.length} {lines.length === 1 ? "item" : "items"}
            </span>
          </div>
          <ProductSearch added={order} onPick={add} />
          {error && (
            <p role="alert" className="text-[13px] font-medium text-[#b42318]">
              {error}
            </p>
          )}
          <div className="max-h-[260px] overflow-y-auto pr-1">
            {lines.length === 0 ? (
              <p className="py-6 text-center text-[14px] text-[#4a4f57]">No products yet. Search above to add one.</p>
            ) : (
              lines.map((p, i) => (
                <Line
                  key={p.name}
                  last={i === lines.length - 1}
                  cells={[
                    p.name,
                    <Qty key="q" value={qty[p.name]} unit={`${p.unit} × ₹${p.rate}`} step={p.unit === "kg" ? 1 : 5} onChange={(n) => setQty({ ...qty, [p.name]: n })} />,
                    rupees(p.rate * qty[p.name]),
                    <button
                      key="x"
                      type="button"
                      aria-label={`Remove ${p.name}`}
                      title="Remove"
                      onClick={() => remove(p.name)}
                      className="grid size-7 place-items-center rounded-[8px] text-[#6b6f78] hover:bg-[#fdecea] hover:text-[#b42318]"
                    >
                      <Icon name="x" className="size-4" />
                    </button>,
                  ]}
                />
              ))
            )}
          </div>
        </FlowCard>
        <ReviewCard
          items={[
            ["Subtotal", rupees(total)],
            ["Tax", "Included"],
            ["Bill total", rupees(total)],
          ]}
          note={`Bill is saved as ${status} and added to ${customer}'s account.`}
        />
      </Workspace>
      {dialog}
    </FlowPage>
  );
}

/** Type to find a product from the price list; Enter or click adds it to the bill. */
function ProductSearch({ added, onPick }: { added: string[]; onPick: (name: string) => void }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const matches = useMemo(() => {
    const t = q.trim().toLowerCase();
    return PRICE_LIST.filter((p) => !t || p.name.toLowerCase().includes(t)).slice(0, 6);
  }, [q]);

  function pick(name: string) {
    onPick(name);
    setQ("");
    setHi(0);
    setOpen(false);
    input.current?.focus();
  }

  return (
    <div className="relative">
      <label className="flex h-11 items-center gap-2.5 rounded-[8px] border border-[#dedbd3] bg-white px-3.5 focus-within:border-[#fac02e] focus-within:ring-3 focus-within:ring-[#fac02e]/25">
        <Icon name="search" className="size-4 shrink-0 text-[#6b6f78]" />
        <input
          ref={input}
          value={q}
          role="combobox"
          aria-expanded={open}
          aria-controls="product-results"
          aria-label="Search products to add"
          placeholder="Search products to add, e.g. bread, puff, cake"
          className="h-full min-w-0 flex-1 bg-transparent text-[14px] text-[#202326] outline-none placeholder:text-[#8a8e96]"
          style={{ outline: "none" }}
          onChange={(e) => {
            setQ(e.target.value);
            setHi(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onBlur={() => setTimeout(() => document.activeElement !== input.current && setOpen(false), 120)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setHi((h) => Math.min(h + 1, matches.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setHi((h) => Math.max(h - 1, 0));
            } else if (e.key === "Enter") {
              e.preventDefault();
              if (matches[hi]) pick(matches[hi].name);
            } else if (e.key === "Escape") setOpen(false);
          }}
        />
      </label>
      {open && (
        <ul id="product-results" role="listbox" className="absolute inset-x-0 top-[calc(100%+6px)] z-20 overflow-hidden rounded-[10px] border border-[#ece8e0] bg-white py-1 shadow-[0_12px_32px_rgba(0,0,0,0.12)]">
          {matches.length === 0 ? (
            <li className="px-3.5 py-3 text-[13px] text-[#4a4f57]">No product called “{q.trim()}”. Add it in Inventory first.</li>
          ) : (
            matches.map((p, i) => {
              const on = added.includes(p.name);
              return (
                <li
                  key={p.name}
                  role="option"
                  aria-selected={i === hi}
                  onMouseDown={(e) => (e.preventDefault(), pick(p.name))}
                  onMouseEnter={() => setHi(i)}
                  className={`flex cursor-pointer items-center justify-between px-3.5 py-2.5 text-[14px] ${i === hi ? "bg-[#fff4d2]" : ""}`}
                >
                  <span className="font-medium text-[#202326]">{p.name}</span>
                  <span className="text-[13px] text-[#4a4f57]">{on ? "Already on the bill" : `₹${p.rate} / ${p.unit}`}</span>
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}

export default function Page() {
  return (
    <Suspense>
      <NewBill />
    </Suspense>
  );
}
