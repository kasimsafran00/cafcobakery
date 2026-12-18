"use client";

import { useState } from "react";
import { FormDialog } from "@/components/app/flow";
import { Field, INPUT, Select } from "@/components/app/settings-ui";
import { CATEGORIES, type Category, type StockItem } from "@/lib/demo/data";
import { SUPPLIERS } from "@/lib/demo/flows";

type NewItem = Omit<StockItem, "code" | "sku">;

const EMPTY = { name: "", category: CATEGORIES[0] as Category, pack: "", unit: "packs", qty: "", reorderAt: "", unitCost: "", supplier: SUPPLIERS[0]!.name };

/** "Add product" form on Inventory: saves a new stock item (demo: on this device). */
export function AddProductDialog({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (item: NewItem) => void }) {
  const [f, setF] = useState(EMPTY);
  const [error, setError] = useState("");
  const close = () => {
    setF(EMPTY);
    setError("");
    onClose();
  };
  const num = (v: string) => (v.trim() === "" ? NaN : Number(v));

  return (
    <FormDialog
      open={open}
      onClose={close}
      title="Add product"
      sub="A new item you stock and sell to shops."
      action="Add product"
      onDone={() => {
        const qty = num(f.qty), reorderAt = num(f.reorderAt), unitCost = num(f.unitCost);
        if (!f.name.trim()) return setError("Enter the product name.");
        if ([qty, reorderAt, unitCost].some((n) => Number.isNaN(n) || n < 0)) return setError("Stock, reorder level and cost must be numbers (0 or more).");
        onAdd({
          name: f.name.trim(),
          category: f.category,
          pack: f.pack.trim() || `per ${f.unit.replace(/s$/, "")}`,
          unit: f.unit,
          qty: Math.round(qty),
          reorderAt: Math.round(reorderAt),
          unitCost: Math.round(unitCost),
          supplier: f.supplier,
        });
        setF(EMPTY);
        setError("");
      }}
    >
      <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field label="Product name">
            <input autoFocus value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="e.g. Milk Bread 400 g" className={INPUT} />
          </Field>
        </div>
        <Field label="Category">
          <Select value={f.category} onChange={(v) => setF({ ...f, category: v as Category })} options={CATEGORIES} />
        </Field>
        <Field label="Supplier">
          <Select value={f.supplier} onChange={(v) => setF({ ...f, supplier: v })} options={SUPPLIERS.map((s) => s.name)} />
        </Field>
        <Field label="Counted in">
          <Select value={f.unit} onChange={(v) => setF({ ...f, unit: v })} options={["packs", "pcs", "bags", "boxes", "trays", "kg", "blocks", "litres"]} />
        </Field>
        <Field label="Pack size (optional)">
          <input value={f.pack} onChange={(e) => setF({ ...f, pack: e.target.value })} placeholder="e.g. 12 pcs per pack" className={INPUT} />
        </Field>
        <Field label="In stock now">
          <input inputMode="numeric" value={f.qty} onChange={(e) => setF({ ...f, qty: e.target.value })} placeholder="0" className={INPUT} />
        </Field>
        <Field label="Reorder when below">
          <input inputMode="numeric" value={f.reorderAt} onChange={(e) => setF({ ...f, reorderAt: e.target.value })} placeholder="10" className={INPUT} />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Buying cost per unit (₹)">
            <input inputMode="decimal" value={f.unitCost} onChange={(e) => setF({ ...f, unitCost: e.target.value })} placeholder="0" className={INPUT} />
          </Field>
        </div>
      </div>
      {error && <p role="alert" className="-mt-2 rounded-[8px] bg-[#fde8e7] px-3 py-2 text-[13px] font-semibold text-[#c71f1a]">{error}</p>}
    </FormDialog>
  );
}
