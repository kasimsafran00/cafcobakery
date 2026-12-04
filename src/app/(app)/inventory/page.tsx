"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/app/icons";
import { cn } from "@/components/ui/cn";
import { CATEGORIES, INCOMING, INVENTORY, inr, stockStatus, type Category, type StockItem, type StockStatus } from "@/lib/demo/data";

const PAGE = 8;
const STATUS_ORDER: Record<StockStatus, number> = { "Out of stock": 0, Critical: 1, Low: 2, "In stock": 3 };
type Sort = "lowest" | "value" | "name";
const SORTS: Record<Sort, string> = { lowest: "Lowest stock first", value: "Highest value first", name: "Name A–Z" };

const STATUS_CLS: Record<StockStatus, string> = {
  "Out of stock": "bg-[#ececec] text-[#3a3d42]",
  Critical: "bg-danger-soft text-danger",
  Low: "bg-[#fff3cf] text-[#8a5a00]",
  "In stock": "bg-success-soft text-success",
};
const BAR_CLS: Record<StockStatus, string> = {
  "Out of stock": "bg-transparent",
  Critical: "bg-danger",
  Low: "bg-brand",
  "In stock": "bg-[#1f7a4a]",
};

export default function InventoryPage() {
  const [tab, setTab] = useState<Category | "All">("All");
  const [status, setStatus] = useState<StockStatus | "All">("All");
  const [supplier, setSupplier] = useState("All");
  const [sort, setSort] = useState<Sort>("lowest");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState<string | null>(null);
  const say = (t: string) => {
    setToast(t);
    setTimeout(() => setToast(null), 2600);
  };

  const suppliers = useMemo(() => ["All", ...Array.from(new Set(INVENTORY.map((i) => i.supplier))).sort()], []);
  const value = INVENTORY.reduce((s, i) => s + i.qty * i.unitCost, 0);
  const lowItems = INVENTORY.filter((i) => ["Critical", "Low"].includes(stockStatus(i)));
  const outItems = INVENTORY.filter((i) => stockStatus(i) === "Out of stock");
  const critical = INVENTORY.filter((i) => stockStatus(i) === "Critical").length;
  const reorder = [...outItems, ...lowItems];
  const reorderCost = reorder.reduce((s, i) => s + Math.max(0, i.reorderAt * 2 - i.qty) * i.unitCost, 0);
  const reorderSuppliers = new Set(reorder.map((i) => i.supplier)).size;

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = INVENTORY.filter(
      (i) =>
        (tab === "All" || i.category === tab) &&
        (status === "All" || stockStatus(i) === status) &&
        (supplier === "All" || i.supplier === supplier) &&
        (!needle || i.name.toLowerCase().includes(needle) || i.sku.toLowerCase().includes(needle)),
    );
    return list.sort((a, b) =>
      sort === "name"
        ? a.name.localeCompare(b.name)
        : sort === "value"
          ? b.qty * b.unitCost - a.qty * a.unitCost
          : STATUS_ORDER[stockStatus(a)] - STATUS_ORDER[stockStatus(b)] || a.qty / a.reorderAt - b.qty / b.reorderAt,
    );
  }, [tab, status, supplier, sort, q]);

  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const current = Math.min(page, pages);
  const shown = rows.slice((current - 1) * PAGE, current * PAGE);
  const reset = () => setPage(1);

  function exportCsv() {
    const head = "product,sku,category,in_stock,unit,reorder_at,unit_cost,stock_value,supplier,status";
    const body = rows.map((i) =>
      [i.name, i.sku, i.category, i.qty, i.unit, i.reorderAt, i.unitCost, i.qty * i.unitCost, i.supplier, stockStatus(i)]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(","),
    );
    const url = URL.createObjectURL(new Blob([[head, ...body].join("\n")], { type: "text/csv" }));
    Object.assign(document.createElement("a"), { href: url, download: "cafco-inventory.csv" }).click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mx-auto max-w-[1202px] px-5 py-8 sm:px-10 lg:pt-[30px] lg:pb-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[26px] leading-tight font-bold text-ink">Inventory</h1>
          <p className="mt-1 text-sm text-muted">{INVENTORY.length} products · Last stock count 30 Nov, 6:30 PM</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex h-10 w-[250px] items-center gap-2.5 rounded-xl border border-line bg-white px-3.5 text-[13px] text-muted">
            <Icon name="search" className="size-[18px]" />
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                reset();
              }}
              className="w-full bg-transparent text-ink outline-none placeholder:text-muted"
              placeholder="Search product name or SKU"
            />
          </label>
          <button type="button" aria-label="Notifications" className="grid size-10 place-items-center rounded-xl border border-line bg-white" onClick={() => say("No new notifications")}>
            <Icon name="bell" className="size-[18px]" />
          </button>
          <button type="button" onClick={exportCsv} className="flex h-10 items-center gap-2 rounded-xl border border-line bg-white px-3.5 text-[13px] font-semibold text-ink">
            <Icon name="export" className="size-4" /> Export
          </button>
          <button type="button" onClick={() => say("Adding products by hand arrives with the backend")} className="flex h-10 items-center gap-1.5 rounded-xl bg-brand px-4 text-[13px] font-semibold text-ink">
            <Icon name="plus" className="size-4" /> Add product
          </button>
        </div>
      </header>

      {/* Summary */}
      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Summary icon="rupee" tone="bg-[#efeeeb] text-ink" label="Stock value" value={inr(value)} sub={`Across ${INVENTORY.length} products`} />
        <Summary icon="alert" tone="bg-danger-soft text-danger" label="Low stock" value={`${lowItems.length} items`} sub={`${critical} critical · reorder soon`} />
        <Summary icon="x" tone="bg-brand-soft text-[#8f660a]" label="Out of stock" value={`${outItems.length} items`} sub={outItems.map((i) => i.name).join(", ") || "None"} />
        <Summary icon="deliveries" tone="bg-[#e6ecfd] text-[#3a5bd9]" label="Incoming" value={`${INCOMING.orders} orders`} sub={`${inr(INCOMING.value)} · arriving by ${INCOMING.when}`} />
      </div>

      {/* Reorder strip */}
      <section className="mt-4 flex flex-wrap items-center gap-4 rounded-[18px] border-2 border-brand bg-white px-5 py-4">
        <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-[#8f660a]">
          <Icon name="cart" />
        </span>
        <span className="min-w-[220px] flex-1">
          <span className="block text-[15px] font-bold text-ink">{reorder.length} items need reordering</span>
          <span className="block text-xs text-muted">
            Suggested order {inr(reorderCost)} from {reorderSuppliers} suppliers, based on your last 14 days of use
          </span>
        </span>
        <button
          type="button"
          onClick={() => {
            setTab("All");
            setStatus("All");
            setSort("lowest");
            reset();
          }}
          className="rounded-xl border border-line bg-white px-4 py-2.5 text-[13px] font-semibold text-ink"
        >
          Review list
        </button>
        <button type="button" onClick={() => say(`${reorderSuppliers} purchase orders drafted`)} className="rounded-xl bg-[#202326] px-4 py-2.5 text-[13px] font-semibold text-white">
          Create purchase orders
        </button>
      </section>

      {/* Tabs + filters */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1 rounded-xl border border-line bg-white p-1" role="tablist">
          {(["All", ...CATEGORIES] as const).map((c) => {
            const n = c === "All" ? INVENTORY.length : INVENTORY.filter((i) => i.category === c).length;
            const active = tab === c;
            return (
              <button
                key={c}
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setTab(c);
                  reset();
                }}
                className={cn("flex h-[30px] items-center gap-1.5 rounded-lg px-2.5 text-[13px]", active ? "bg-[#202326] font-semibold text-white" : "text-[#3a3d42] hover:bg-canvas")}
              >
                {c}
                <span className={cn("text-[11px]", active ? "text-brand" : "text-muted")}>{n}</span>
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-2">
          <Filter label="Status" value={status} options={["All", "Out of stock", "Critical", "Low", "In stock"]} onChange={(v) => { setStatus(v as StockStatus | "All"); reset(); }} />
          <Filter label="Supplier" value={supplier} options={suppliers} onChange={(v) => { setSupplier(v); reset(); }} />
          <Filter label="Sort" value={sort} options={Object.keys(SORTS)} labels={SORTS} onChange={(v) => setSort(v as Sort)} />
        </div>
      </div>

      {/* Table */}
      <div className="mt-4 overflow-hidden rounded-[18px] border border-line bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[940px] text-left text-[13px]">
            <thead className="bg-[#faf9f6] text-[10px] font-semibold tracking-wider text-muted uppercase">
              <tr>
                {["Product", "Category", "In stock", "Reorder at", "Unit cost", "Stock value", "Supplier", "Status", ""].map((h) => (
                  <th key={h} className="px-4 py-3.5 font-semibold first:pl-4">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {shown.map((i) => (
                <Row key={i.sku} item={i} onReorder={() => say(`Purchase order drafted for ${i.name}`)} />
              ))}
              {shown.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-muted">
                    No products match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-xs text-muted">
          <span>
            Showing {rows.length ? (current - 1) * PAGE + 1 : 0}–{Math.min(current * PAGE, rows.length)} of {rows.length} products · sorted by {SORTS[sort].toLowerCase()}
          </span>
          <div className="flex gap-1.5">
            <PageBtn disabled={current === 1} onClick={() => setPage(current - 1)}>
              ‹
            </PageBtn>
            {Array.from({ length: pages }, (_, k) => (
              <PageBtn key={k} active={k + 1 === current} onClick={() => setPage(k + 1)}>
                {k + 1}
              </PageBtn>
            ))}
            <PageBtn disabled={current === pages} onClick={() => setPage(current + 1)}>
              ›
            </PageBtn>
          </div>
        </div>
      </div>

      {toast && (
        <div role="status" className="fixed right-6 bottom-6 z-50 rounded-xl bg-[#202326] px-4 py-3 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}

function Row({ item: i, onReorder }: { item: StockItem; onReorder: () => void }) {
  const s = stockStatus(i);
  const pct = Math.min(100, (i.qty / (i.reorderAt * 2)) * 100);
  const urgent = s === "Out of stock" || s === "Critical";
  return (
    <tr className="hover:bg-[#fcfbf8]">
      <td className="py-3 pr-4 pl-4">
        <div className="flex items-center gap-3">
          <span className="grid size-[34px] shrink-0 place-items-center rounded-lg bg-brand-soft text-[11px] font-bold text-[#8f660a]">{i.code}</span>
          <span>
            <span className="block font-semibold text-ink">{i.name}</span>
            <span className="block text-[11px] text-muted">
              {i.sku} · {i.pack}
            </span>
          </span>
        </div>
      </td>
      <td className="px-4 text-[#3a3d42]">{i.category}</td>
      <td className="px-4">
        <span className={cn("block font-semibold", urgent ? "text-danger" : "text-ink")}>
          {i.qty.toLocaleString("en-IN")} {i.unit}
        </span>
        <span className="mt-1.5 block h-1.5 w-[100px] rounded-full bg-[#eceae5]">
          <span className={cn("block h-full rounded-full", BAR_CLS[s])} style={{ width: `${pct}%` }} />
        </span>
      </td>
      <td className="px-4 text-muted">{i.reorderAt}</td>
      <td className="px-4 text-[#3a3d42]">{inr(i.unitCost)}</td>
      <td className="px-4 font-semibold text-ink">{inr(i.qty * i.unitCost)}</td>
      <td className="px-4 text-[#3a3d42]">{i.supplier}</td>
      <td className="px-4">
        <span className={cn("rounded-full px-2 py-1 text-[10px] font-semibold whitespace-nowrap", STATUS_CLS[s])}>{s}</span>
      </td>
      <td className="pr-4 pl-2 text-right">
        {s === "In stock" ? (
          <button type="button" className="px-3 py-1.5 text-xs text-muted hover:text-ink">
            Details
          </button>
        ) : (
          <button
            type="button"
            onClick={onReorder}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-semibold",
              s === "Out of stock" ? "bg-[#202326] text-white" : "border border-line bg-white text-ink",
            )}
          >
            Reorder
          </button>
        )}
      </td>
    </tr>
  );
}

function Summary({ icon, tone, label, value, sub }: { icon: Parameters<typeof Icon>[0]["name"]; tone: string; label: string; value: string; sub: string }) {
  return (
    <div className="flex items-center gap-3.5 rounded-[18px] border border-line bg-white px-4 py-4">
      <span className={cn("grid size-11 shrink-0 place-items-center rounded-xl", tone)}>
        <Icon name={icon} />
      </span>
      <span className="min-w-0">
        <span className="block text-xs text-muted">{label}</span>
        <span className="block text-[22px] leading-tight font-bold text-ink">{value}</span>
        <span className="block truncate text-[11px] text-muted">{sub}</span>
      </span>
    </div>
  );
}

function Filter({
  label,
  value,
  options,
  labels,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  labels?: Record<string, string>;
  onChange: (v: string) => void;
}) {
  return (
    <label className="relative flex h-10 items-center rounded-xl border border-line bg-white pr-9 pl-3.5 text-[13px] font-semibold text-ink">
      {label}:&nbsp;
      <select value={value} onChange={(e) => onChange(e.target.value)} className="cursor-pointer appearance-none bg-transparent font-semibold outline-none">
        {options.map((o) => (
          <option key={o} value={o}>
            {labels?.[o] ?? o}
          </option>
        ))}
      </select>
      <Icon name="chevron" className="pointer-events-none absolute right-3 size-4" />
    </label>
  );
}

function PageBtn({ children, active, disabled, onClick }: { children: React.ReactNode; active?: boolean; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "grid size-8 place-items-center rounded-lg border text-xs font-semibold disabled:opacity-40",
        active ? "border-[#202326] bg-[#202326] text-white" : "border-line bg-white text-ink",
      )}
    >
      {children}
    </button>
  );
}
