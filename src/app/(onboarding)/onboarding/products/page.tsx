"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { BackLink, Field, Heading, OnboardingShell, PrimaryButton, StepPills } from "@/components/onboarding/kit";
import { Notice } from "@/components/onboarding/Notice";
import { useGuard } from "@/components/onboarding/useGuard";
import { cn } from "@/components/ui/cn";
import * as api from "@/lib/onboarding/api";
import { CSV_TEMPLATE, formatRupees, parseProductsCsv, type RowError } from "@/lib/onboarding/csv";
import { SAMPLE_PRODUCTS } from "@/lib/onboarding/sample";
import { useOnboarding } from "@/lib/onboarding/store";
import type { Product, ProductsSource } from "@/lib/onboarding/types";

const OPTIONS: { id: ProductsSource; title: string; text: string; icon: string }[] = [
  { id: "file", title: "Upload a spreadsheet", text: "CSV or Excel. Get our template if you need one.", icon: "M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5" },
  { id: "manual", title: "Add them one by one", text: "Best if you sell fewer than 20 items.", icon: "M4 20h4L19 9l-4-4L4 16zM13 7l4 4" },
  { id: "sample", title: "Start from a sample bakery list", text: "Breads, buns, cakes and rusks with typical prices.", icon: "M12 3l8 4v10l-8 4-8-4V7zM4 7l8 4 8-4M12 11v10" },
];

export default function ProductsPage() {
  const ready = useGuard("business");
  const router = useRouter();
  const { state, update } = useOnboarding();
  const [source, setSource] = useState<ProductsSource>(state.products?.source ?? "file");
  const [fileItems, setFileItems] = useState<Product[]>(state.products?.source === "file" ? state.products.items : []);
  const [fileName, setFileName] = useState<string | null>(state.products?.fileName ?? null);
  const [rowErrors, setRowErrors] = useState<RowError[]>([]);
  const [manual, setManual] = useState<Product[]>(state.products?.source === "manual" ? state.products.items : []);
  const [draft, setDraft] = useState({ name: "", unit: "piece", rate: "", qty: "" });
  const [draftError, setDraftError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  if (!ready) return null;

  const items = source === "file" ? fileItems : source === "manual" ? manual : SAMPLE_PRODUCTS;

  async function onFile(f: File | undefined) {
    if (!f) return;
    setError(null);
    if (!/\.csv$/i.test(f.name)) {
      setError("Save the sheet as CSV first (File → Download → CSV), then upload it here.");
      return;
    }
    const res = parseProductsCsv(await f.text());
    setFileName(f.name);
    setFileItems(res.products);
    setRowErrors(res.errors);
  }

  function addManual() {
    const rate = Number(draft.rate);
    const qty = Number(draft.qty);
    if (draft.name.trim().length < 2) return setDraftError("Enter the product name.");
    if (!(rate > 0)) return setDraftError("Enter the wholesale rate in rupees.");
    if (!Number.isInteger(qty) || qty < 0) return setDraftError("Enter the quantity in stock as a whole number.");
    setManual((m) => [
      ...m,
      { name: draft.name.trim(), category: "", unit: draft.unit || "piece", wholesaleRate: Math.round(rate * 100), purchaseRate: null, batchNo: "", quantity: qty, expiryDate: null },
    ]);
    setDraft({ name: "", unit: draft.unit, rate: "", qty: "" });
    setDraftError(null);
  }

  async function save(skip = false) {
    if (!skip && items.length === 0) {
      setError(
        source === "file"
          ? "Upload a CSV with at least one good row, or choose another option."
          : "Add at least one product, or choose another option.",
      );
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await api.importProducts(skip ? [] : items, skip ? null : source);
      update({ products: skip ? { items: [], source: null, fileName: null, skipped: true } : { items, source, fileName, skipped: false } });
      router.push("/onboarding/team");
    } catch (err) {
      setLoading(false);
      setError(api.errorText(err));
    }
  }

  function downloadTemplate() {
    const url = URL.createObjectURL(new Blob([CSV_TEMPLATE], { type: "text/csv" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "cafco-products-template.csv" });
    a.click();
    URL.revokeObjectURL(url);
  }

  const b = state.business!;
  return (
    <OnboardingShell
      footer="save"
      scene={{
        mode: "shop",
        signName: b.name,
        address: `${b.city} · ${b.pin}`,
        stocked: items.length > 0,
        caption:
          items.length > 0
            ? { title: "Shelves, stocked.", text: "Every product you add lands in the window." }
            : { title: "Empty shelves, for now.", text: "Add your products and watch the window fill up." },
      }}
      topRight={<BackLink href="/onboarding/business" />}
    >
      <StepPills current={2} />
      <Heading before="Stock your" accent="shelves." sub="Bring in your catalogue. Every product shows up in your shop window." />

      <div className="flex flex-col gap-3" role="radiogroup" aria-label="How to add products">
        {OPTIONS.map((o) => {
          const active = source === o.id;
          return (
            <div key={o.id}>
              <button
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => {
                  setSource(o.id);
                  setError(null);
                }}
                className={cn(
                  "flex w-full items-center gap-4 rounded-2xl border px-4 py-3.5 text-left transition",
                  active ? "border-brand bg-white shadow-sm" : "border-transparent bg-field hover:bg-[#f2e8d6]",
                )}
              >
                <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", active ? "bg-brand-soft" : "bg-white")}>
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden>
                    <path d={o.icon} />
                  </svg>
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-semibold">{o.title}</span>
                  <span className="block text-xs text-cocoa">{o.text}</span>
                </span>
                <span className={cn("grid size-5 place-items-center rounded-full border-2", active ? "border-brand" : "border-[#d9c9ad]")}>
                  {active && <span className="size-2.5 rounded-full bg-brand" />}
                </span>
              </button>

              {active && o.id === "file" && (
                <div className="mt-2 flex flex-col gap-2">
                  <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
                  {fileName && fileItems.length > 0 && (
                    <div className="flex items-center justify-between rounded-xl bg-success-soft px-4 py-2.5 text-xs">
                      <span className="font-semibold">✓ {fileName}</span>
                      <span className="text-success">{fileItems.length} products ready</span>
                    </div>
                  )}
                  {rowErrors.length > 0 && (
                    <Notice tone="info">
                      <p className="font-semibold">
                        {rowErrors.length} row{rowErrors.length > 1 ? "s" : ""} need a look. We’ll import the good rows and keep these in Products to fix later.
                      </p>
                      <ul className="mt-1.5 max-h-28 overflow-y-auto">
                        {rowErrors.slice(0, 8).map((r) => (
                          <li key={r.row}>
                            Row {r.row}: {r.message}
                          </li>
                        ))}
                      </ul>
                    </Notice>
                  )}
                  <div className="flex gap-3 text-xs">
                    <button type="button" onClick={() => fileRef.current?.click()} className="font-semibold text-link hover:underline">
                      {fileName ? "Choose another file" : "Choose a CSV file"}
                    </button>
                    <span className="text-cocoa">·</span>
                    <button type="button" onClick={downloadTemplate} className="font-semibold text-link hover:underline">
                      Download template
                    </button>
                  </div>
                </div>
              )}

              {active && o.id === "manual" && (
                <div className="mt-2 rounded-2xl bg-field p-3">
                  <div className="grid grid-cols-[1fr_80px] gap-2">
                    <Field label="Product" placeholder="Milk Bread 400g" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className="bg-white" />
                    <Field label="Unit" placeholder="piece" value={draft.unit} onChange={(e) => setDraft({ ...draft, unit: e.target.value })} className="bg-white" />
                    <Field label="Wholesale rate (₹)" inputMode="decimal" placeholder="40" value={draft.rate} onChange={(e) => setDraft({ ...draft, rate: e.target.value })} className="bg-white" />
                    <Field label="In stock" inputMode="numeric" placeholder="100" value={draft.qty} onChange={(e) => setDraft({ ...draft, qty: e.target.value })} className="bg-white" />
                  </div>
                  {draftError && (
                    <p role="alert" className="mt-2 text-xs text-danger">
                      {draftError}
                    </p>
                  )}
                  <button type="button" onClick={addManual} className="mt-3 h-10 w-full rounded-full bg-brand text-sm font-semibold">
                    + Add product
                  </button>
                  {manual.length > 0 && (
                    <ul className="mt-3 divide-y divide-field-line rounded-xl bg-white text-xs">
                      {manual.map((p, i) => (
                        <li key={i} className="flex items-center justify-between px-3 py-2">
                          <span className="font-semibold">{p.name}</span>
                          <span className="flex items-center gap-3 text-cocoa">
                            {formatRupees(p.wholesaleRate)} · {p.quantity} {p.unit}
                            <button type="button" aria-label={`Remove ${p.name}`} onClick={() => setManual((m) => m.filter((_, j) => j !== i))}>
                              ✕
                            </button>
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {active && o.id === "sample" && (
                <p className="mt-2 rounded-xl bg-success-soft px-4 py-2.5 text-xs text-success">
                  {SAMPLE_PRODUCTS.length} sample products ready. You can edit prices in Inventory later.
                </p>
              )}
            </div>
          );
        })}
      </div>

      {error && (
        <Notice tone="error" className="mt-4">
          {error}
        </Notice>
      )}

      <PrimaryButton type="button" loading={loading} onClick={() => save()} className="mt-5">
        Continue
      </PrimaryButton>
      <button type="button" onClick={() => save(true)} className="mt-3 w-full text-center text-xs font-semibold text-espresso-2 hover:underline">
        I’ll add products later
      </button>
    </OnboardingShell>
  );
}
