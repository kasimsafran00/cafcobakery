"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/app/icons";
import { Button, Main, Page, PageHeader, Row, Spacer, Table, Tabs, useToast } from "@/components/app/kit";
import { cn } from "@/components/ui/cn";
import { codeFor, nextSku, useInventory } from "@/lib/demo/inventoryStore";
import { AddProductDialog } from "./AddProductDialog";
import { CATEGORIES, INCOMING, INVENTORY, inr, stockStatus, type Category, type StockItem, type StockStatus } from "@/lib/demo/data";

/**
 * Inventory: kasim's final card-grid design (Figma 963:2458), in the final
 * desktop shell. Items below their reorder level start in the reorder basket.
 */

const ORDER: Record<StockStatus, number> = { "Out of stock": 0, Critical: 1, Low: 2, "In stock": 3 };
const LABEL: Record<StockStatus, string> = { "Out of stock": "Out of stock", Critical: "Critical", Low: "Low", "In stock": "Healthy" };
const CHIP: Record<StockStatus, string> = {
  "Out of stock": "bg-[#fde8e7] text-[#c71f1a]",
  Critical: "bg-[#fde8e7] text-[#c71f1a]",
  Low: "bg-[#fff1d6] text-[#9e6105]",
  "In stock": "bg-[#e7f6ee] text-[#1a8547]",
};
const SEG: Record<StockStatus, string> = { "Out of stock": "bg-[#c71f1a]", Critical: "bg-[#c71f1a]", Low: "bg-[#fac02e]", "In stock": "bg-[#1f7a4a]" };
/** Suggested order sizes from the design; other items top up to twice their reorder level. */
const SUGGESTED: Record<string, number> = { "SG-011": 6, "CO-004": 10, "FL-024": 8, "IN-006": 10, "DA-018": 4, "PK-031": 100 };
const suggest = (i: StockItem) => SUGGESTED[i.sku] ?? Math.max(1, i.reorderAt * 2 - i.qty);
const SHORT: Record<Category, string> = { "Raw materials": "Raw materials", Dairy: "Dairy", Packaging: "Packaging", "Finished goods": "Finished" };

export default function InventoryPage() {
  const say = useToast();
  const [tab, setTab] = useState<Category | "All">("All");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [q, setQ] = useState("");
  const { items: ALL, added, add } = useInventory();
  const isNew = (sku: string) => added.some((i) => i.sku === sku);
  const [adding, setAdding] = useState(false);
  const [basket, setBasket] = useState<Record<string, number>>(() =>
    Object.fromEntries(INVENTORY.filter((i) => i.category !== "Finished goods" && stockStatus(i) !== "In stock").map((i) => [i.sku, suggest(i)])),
  );

  const counts = {
    healthy: ALL.filter((i) => stockStatus(i) === "In stock").length,
    low: ALL.filter((i) => ["Low", "Critical"].includes(stockStatus(i))).length,
    out: ALL.filter((i) => stockStatus(i) === "Out of stock").length,
  };
  const value = ALL.reduce((s, i) => s + i.qty * i.unitCost, 0);

  const rows = useMemo(() => {
    const n = q.trim().toLowerCase();
    return ALL.filter((i) => (tab === "All" || i.category === tab) && (!n || `${i.name} ${i.sku}`.toLowerCase().includes(n))).sort(
      (a, b) => Number(isNew(b.sku)) - Number(isNew(a.sku)) || ORDER[stockStatus(a)] - ORDER[stockStatus(b)] || a.qty / a.reorderAt - b.qty / b.reorderAt,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, q, ALL]);
  // Every matching product, scrolled inside the card area (kasim: scroll, no 1/3 pager).
  const shown = rows;

  const inBasket = ALL.filter((i) => basket[i.sku]);
  const groups = Array.from(new Set(inBasket.map((i) => i.supplier))).map((s) => ({ supplier: s, items: inBasket.filter((i) => i.supplier === s) }));
  const total = inBasket.reduce((s, i) => s + basket[i.sku] * i.unitCost, 0);
  const setQty = (sku: string, n: number) =>
    setBasket((b) => {
      const next = { ...b };
      if (n <= 0) delete next[sku];
      else next[sku] = n;
      return next;
    });

  return (
    <Page>
      <PageHeader title="Inventory" sub={`${ALL.length} products  ·  Last stock count 30 Nov, 6:30 PM`} search="Search product name or SKU" onSearch={setQ} />
      <Main>
        {/* Stock health */}
        <section className="flex flex-col gap-3 rounded-[18px] bg-[linear-gradient(143deg,#ffe18c_0%,#fff7e3_100%)] px-[22px] py-3.5 lg:h-[120px] lg:shrink-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h2 className="text-[17px] font-bold text-[#171a1f]">Stock health</h2>
            <span className="text-[12.5px] font-medium text-[#6b707a]">
              {ALL.length} products · {inr(value)} in stock
            </span>
            <span className="flex-1" />
            <span className="flex items-center gap-1.5 rounded-full bg-[#e8effd] px-3 py-1 text-[12px] font-semibold text-[#2f5bd3]">
              <Icon name="truck" className="size-4" />
              {INCOMING.orders} orders arriving by {INCOMING.when} · {inr(INCOMING.value)}
            </span>
            <Button icon="plus" variant="primary" onClick={() => setAdding(true)} className="py-2 text-[13px]">
              Add product
            </Button>
          </div>
          <div className="flex h-2.5 shrink-0 gap-1">
            <span className="fx-bar rounded-full bg-[#1f7a4a]" style={{ flex: counts.healthy }} />
            <span className="fx-bar rounded-full bg-[#fac02e]" style={{ flex: counts.low }} />
            <span className="fx-bar rounded-full bg-[#c71f1a]" style={{ flex: counts.out }} />
          </div>
          <div className="flex gap-5 text-[12px] font-medium text-[#6b707a]">
            <span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-[#1f7a4a]" />Healthy <b className="text-[#171a1f]">{counts.healthy}</b></span>
            <span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-[#fac02e]" />Low stock <b className="text-[#171a1f]">{counts.low}</b></span>
            <span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-[#c71f1a]" />Out of stock <b className="text-[#171a1f]">{counts.out}</b></span>
          </div>
        </section>

        <div className="grid gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-[752fr_352fr]">
          {/* Products */}
          <div className="flex min-h-0 flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Tabs
                label="Category"
                value={tab}
                onChange={setTab}
                items={[
                  { id: "All", label: "All", count: ALL.length },
                  ...CATEGORIES.map((c) => ({ id: c, label: SHORT[c], count: ALL.filter((i) => i.category === c).length })),
                ]}
              />
              <Spacer />
              <span className="text-[12px] font-medium text-[#6b707a]">
                {rows.length} {rows.length === 1 ? "product" : "products"}
              </span>
              <div className="flex rounded-[10px] border border-[#e6e6e6] bg-white p-0.5">
                {(["grid", "list"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    aria-label={v === "grid" ? "Card view" : "List view"}
                    aria-pressed={view === v}
                    onClick={() => setView(v)}
                    className={cn("grid size-7 place-items-center rounded-[8px]", view === v ? "bg-[#22252a] text-white" : "text-[#303030]")}
                  >
                    <Icon name={v} className="size-4" />
                  </button>
                ))}
              </div>
            </div>

            {view === "grid" ? (
              <div className="-mr-2 grid min-h-0 flex-1 grid-cols-1 content-start gap-3 overflow-y-auto pr-2 pb-1 sm:grid-cols-2 lg:grid-cols-3 lg:auto-rows-[224px]">
                {shown.map((i) => (
                  <StockCard key={i.sku} item={i} qty={basket[i.sku]} onAdd={() => setQty(i.sku, suggest(i))} onRemove={() => setQty(i.sku, 0)} />
                ))}
              </div>
            ) : (
              <div className="min-h-0 flex-1 overflow-y-auto rounded-[18px] border border-[#ece8e0] bg-white px-4 py-3">
                <Table cols="minmax(0,1fr) 110px 90px 90px 110px" head={[{ label: "Product" }, { label: "In stock", align: "right" }, { label: "Reorder at", align: "right" }, { label: "Status", align: "right" }, { label: "", align: "right" }]}>
                  {shown.map((i, n) => {
                    const st = stockStatus(i);
                    return (
                      <Row key={i.sku} last={n === shown.length - 1} className="py-[9px]">
                        <span className="flex min-w-0 flex-col gap-0.5">
                          <span className="truncate font-semibold text-[#171a1f]">{i.name}</span>
                          <span className="text-[11.5px] text-[#6b707a]">{i.sku} · {i.category}</span>
                        </span>
                        <span className={cn("text-right", ["Out of stock", "Critical"].includes(st) && "font-semibold text-[#c71f1a]")}>{i.qty} {i.unit}</span>
                        <span className="text-right">{i.reorderAt}</span>
                        <span className="justify-self-end"><span className={cn("rounded-full px-2.5 py-1 text-[10px] font-semibold", CHIP[st])}>{LABEL[st]}</span></span>
                        <span className="justify-self-end">
                          {basket[i.sku] ? (
                            <button type="button" onClick={() => setQty(i.sku, 0)} className="text-[12px] font-semibold text-[#9e6105]">✓ In basket</button>
                          ) : (
                            <button type="button" onClick={() => setQty(i.sku, suggest(i))} className="text-[12px] font-semibold text-[#171a1f] underline">+ Add</button>
                          )}
                        </span>
                      </Row>
                    );
                  })}
                </Table>
              </div>
            )}
          </div>

          {/* Reorder basket */}
          <aside className="flex min-h-0 flex-col gap-3 rounded-[18px] border-2 border-[#fac02e] bg-white px-5 py-5" aria-label="Reorder basket">
            <div className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-[10px] bg-[#fff1d6] text-[#9e6105]">
                <Icon name="cart" className="size-5" />
              </span>
              <div>
                <h2 className="text-[17px] font-bold text-[#171a1f]">Reorder basket</h2>
                <p className="text-[12px] font-medium text-[#6b707a]">Auto-filled with items below reorder level</p>
              </div>
            </div>
            <div className="-mr-2 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pr-2">
              {groups.length === 0 && <p className="py-8 text-center text-[13px] text-[#6b707a]">Basket is empty. Add items from the cards.</p>}
              {groups.map((g) => (
                <div key={g.supplier} className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-[10.5px] font-semibold tracking-wider text-[#6b707a] uppercase">
                    <span>{g.supplier}</span>
                    <span className="normal-case tracking-normal">{g.items.length} {g.items.length === 1 ? "item" : "items"}</span>
                  </div>
                  {g.items.map((i) => (
                    <div key={i.sku} className="flex items-center gap-2 rounded-[10px] bg-[#f7f7f5] px-3 py-2">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-semibold text-[#171a1f]">{i.name}</span>
                        <span className="text-[12px] font-medium text-[#6b707a]">{inr(basket[i.sku] * i.unitCost)}</span>
                      </span>
                      <span className="flex items-center rounded-[8px] border border-[#e3e3e3] bg-white">
                        <button type="button" aria-label={`Less ${i.name}`} onClick={() => setQty(i.sku, basket[i.sku] - step(i))} className="px-2 py-1 text-[#303030]">
                          <Icon name="minus" className="size-3" />
                        </button>
                        <span className="min-w-[62px] text-center text-[12px] font-semibold whitespace-nowrap text-[#171a1f]">
                          {basket[i.sku]} {i.unit}
                        </span>
                        <button type="button" aria-label={`More ${i.name}`} onClick={() => setQty(i.sku, basket[i.sku] + step(i))} className="px-2 py-1 text-[#303030]">
                          <Icon name="plus" className="size-3" />
                        </button>
                      </span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <div className="flex items-end justify-between border-t border-[#ededed] pt-3">
              <span>
                <span className="block text-[12px] font-medium text-[#303030]">Estimated total</span>
                <span className="text-[11.5px] font-medium text-[#6b707a]">
                  {inBasket.length} items · {groups.length} suppliers
                </span>
              </span>
              <span className="text-[24px] font-bold text-[#04103b]">{inr(total)}</span>
            </div>
            <Button
              variant="dark"
              onClick={() => {
                if (!groups.length) return say("Add items to the basket first");
                say(`${groups.length} purchase orders created`);
                setBasket({});
              }}
              className="w-full"
            >
              Create {groups.length} purchase {groups.length === 1 ? "order" : "orders"}
            </Button>
          </aside>
        </div>
      </Main>
      <AddProductDialog
        open={adding}
        onClose={() => setAdding(false)}
        onAdd={(p) => {
          const item = { ...p, code: codeFor(p.name), sku: nextSku(p.name, ALL) };
          add(item);
          setAdding(false);
          setTab("All");
          say(`${item.name} added to inventory`);
        }}
      />
    </Page>
  );
}

const step = (i: StockItem) => (i.reorderAt >= 100 ? 50 : 1);

function StockCard({ item: i, qty, onAdd, onRemove }: { item: StockItem; qty?: number; onAdd: () => void; onRemove: () => void }) {
  const st = stockStatus(i);
  const danger = st === "Out of stock" || st === "Critical";
  const filled = Math.max(0, Math.min(10, Math.round((i.qty / i.reorderAt) * 5)));
  return (
    <article
      className={cn(
        "flex min-h-0 flex-col gap-1.5 rounded-[16px] border bg-white px-4 py-3",
        danger ? "border-[#f5cfcc]" : "border-[#ececec]",
      )}
    >
      <div className="flex items-center justify-between">
        <span className="grid size-[30px] place-items-center rounded-[8px] bg-[#fff1d6] text-[11px] font-bold text-[#9e6105]">{i.code}</span>
        <span className={cn("rounded-full px-2 py-0.5 text-[10.5px] font-semibold", CHIP[st])}>{LABEL[st]}</span>
      </div>
      <div>
        <p className="truncate text-[14.5px] font-semibold text-[#171a1f]">{i.name}</p>
        <p className="truncate text-[11px] font-medium text-[#6b707a]">
          {i.sku} · {i.category}
        </p>
      </div>
      <p className="flex items-baseline gap-1.5">
        <span className={cn("text-[28px] leading-none font-bold", danger ? "text-[#c71f1a]" : "text-[#171a1f]")}>{i.qty.toLocaleString("en-IN")}</span>
        <span className="text-[13px] font-medium text-[#303030]">{i.unit} left</span>
      </p>
      <div className="flex gap-1">
        {Array.from({ length: 10 }, (_, n) => (
          <i key={n} className={cn("h-[5px] flex-1 rounded-full", n < filled ? SEG[st] : "bg-[#ececec]")} />
        ))}
      </div>
      <p className="truncate text-[11.5px] font-medium text-[#6b707a]">
        Reorder at {i.reorderAt.toLocaleString("en-IN")} · {inr(i.unitCost)} / {i.unit.replace(/s$/, "")}
      </p>
      {qty ? (
        <button type="button" onClick={onRemove} title="Remove from basket" className="mt-auto flex items-center justify-center gap-1.5 rounded-[10px] bg-[#fff1d6] py-2 text-[12.5px] font-semibold text-[#9e6105]">
          <Icon name="check" className="size-3.5" /> In basket · {qty} {i.unit}
        </button>
      ) : (
        <button type="button" onClick={onAdd} className="mt-auto rounded-[10px] border border-[#cfcfcf] py-2 text-[12.5px] font-semibold text-[#171a1f] hover:bg-[#f7f7fa]">
          + Add to basket
        </button>
      )}
    </article>
  );
}
