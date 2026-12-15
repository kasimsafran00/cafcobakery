"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/components/ui/cn";
import { Icon } from "@/components/mobile/ui";
import { ASPECT, ShelfArt, fit } from "@/components/mobile/scene";
import { ART_SPACE, StepShell, field, fieldText, useOnboard, type Item } from "@/components/mobile/onboard";
import { CSV_TEMPLATE, parseProductsCsv } from "@/lib/onboarding/csv";

type Mode = "csv" | "manual" | "list";

/** Step 3: bring in the items they sell: spreadsheet upload, one by one, or a ready list. */
export default function Items() {
  const router = useRouter();
  const { data, save, ready } = useOnboard();
  const fileRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<Mode>("csv");
  const [csv, setCsv] = useState<{ file: string; items: Item[]; errors: string[] } | null>(null);
  const [manual, setManual] = useState<Item[]>([]);
  const [draft, setDraft] = useState({ name: "", rate: "" });

  useEffect(() => {
    if (!ready) return;
    if (data.itemsSource === "csv") { setMode("csv"); setCsv({ file: data.fileName, items: data.items, errors: [] }); }
    if (data.itemsSource === "manual") { setMode("manual"); setManual(data.items); }
    if (data.itemsSource === "list") setMode("list");
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = async (f: File | undefined) => {
    if (!f) return;
    const res = parseProductsCsv(await f.text());
    setCsv({
      file: f.name,
      items: res.products.map((p) => ({ name: p.name, rate: p.wholesaleRate / 100, unit: p.unit })),
      errors: res.errors.slice(0, 3).map((e) => (e.row ? `Row ${e.row}: ${e.message}` : e.message)),
    });
  };
  const template = () => {
    const url = URL.createObjectURL(new Blob([CSV_TEMPLATE], { type: "text/csv" }));
    const a = document.createElement("a"); a.href = url; a.download = "cafco-items-template.csv"; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const addManual = () => {
    const rate = Number(draft.rate);
    if (draft.name.trim().length < 2 || !(rate > 0)) return;
    setManual((m) => [...m, { name: draft.name.trim(), rate, unit: "piece" }]);
    setDraft({ name: "", rate: "" });
  };

  const csvCount = csv?.items.length ?? 0;
  const listCount = data.itemsSource === "list" ? data.items.length : 0;
  const cta = mode === "csv" ? (csvCount ? `Import ${csvCount} items` : "Choose a file")
    : mode === "manual" ? (manual.length ? `Add ${manual.length} item${manual.length > 1 ? "s" : ""}` : "Add at least one item")
    : listCount ? `Continue with ${listCount} items` : "Open the list";
  const next = () => {
    if (mode === "csv") { if (!csvCount) return fileRef.current?.click(); save({ items: csv!.items, itemsSource: "csv", fileName: csv!.file }); }
    else if (mode === "manual") save({ items: manual, itemsSource: "manual", fileName: "" });
    else if (!listCount) return router.push("/m/start/items/list");
    router.push("/m/start/team");
  };

  return (
    <StepShell step={3} back="/m/start/business" title="Add the items you sell" sub="Bring in your item list. Every item gets its rate on every bill."
      art={<ShelfArt width={fit(230, ASPECT.shelf, ART_SPACE)} />} skip={() => router.push("/m/start/team")} cta={cta} onNext={next}
      disabled={mode === "manual" && !manual.length}
      foot={<button type="button" onClick={template} className="m-press mx-auto mt-3 block text-[13px] font-semibold text-[#9E6105] underline underline-offset-4">Download the CSV template</button>}>
      <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
      <div className="space-y-2.5">
        <Option id="csv" mode={mode} onPick={() => setMode("csv")} icon={<span className="text-[11px] font-extrabold">CSV</span>} title="Upload a spreadsheet" sub="CSV or Excel file from your phone.">
          {csv ? (
            <div className="mt-3 space-y-2">
              <div className={cn("flex items-center gap-2 rounded-[14px] px-3 py-2.5 text-[13px] font-semibold", csvCount ? "bg-[#E8F6EE] text-[#17703F]" : "bg-[#FDECEC] text-[#B42318]")}>
                <Icon name={csvCount ? "check" : "alert"} size={16} stroke={2.4} />
                <span className="min-w-0 flex-1 truncate">{csv.file} · {csvCount ? `${csvCount} items ready` : "no items found"}</span>
                <button type="button" onClick={() => fileRef.current?.click()} className="m-press shrink-0 text-[12.5px] underline">Change</button>
              </div>
              {csv.errors.map((e) => <p key={e} className="px-1 text-[12px] text-[#B42318]">{e}</p>)}
            </div>
          ) : (
            <button type="button" onClick={() => fileRef.current?.click()}
              className="m-press mt-3 flex w-full items-center justify-center gap-2 rounded-[14px] border border-dashed border-[#E0C27A] bg-[#FFFBED] py-3 text-[13.5px] font-semibold text-[#9E6105]">
              <Icon name="file" size={16} />Choose a file
            </button>
          )}
        </Option>
        <Option id="manual" mode={mode} onPick={() => setMode("manual")} icon={<Icon name="plus" size={19} stroke={2.4} />} title="Add them one by one" sub="Best if you sell fewer than 20 items.">
          <div className="mt-3 space-y-2">
            {manual.map((m, i) => (
              <div key={i} className="flex items-center gap-2 rounded-[14px] bg-[#F5F3EF] px-3 py-2.5 text-[13.5px]">
                <span className="min-w-0 flex-1 truncate font-semibold">{m.name}</span><span className="font-bold">₹{m.rate}</span>
                <button type="button" aria-label={`Remove ${m.name}`} onClick={() => setManual((x) => x.filter((_, j) => j !== i))} className="m-press text-[#6B6F76]"><Icon name="x" size={14} stroke={2.4} /></button>
              </div>
            ))}
            <div className="flex gap-2">
              <span className={cn(field, "h-12 flex-1")}><input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Item name" className={fieldText} /></span>
              <span className={cn(field, "h-12 w-[92px] px-3")}><span className="text-[14px] font-semibold">₹</span><input value={draft.rate} onChange={(e) => setDraft({ ...draft, rate: e.target.value.replace(/[^\d.]/g, "") })} inputMode="decimal" placeholder="Rate" className={fieldText} /></span>
              <button type="button" aria-label="Add item" onClick={addManual} className="m-press grid size-12 shrink-0 place-items-center rounded-[16px] bg-[#22252A] text-white"><Icon name="plus" size={18} stroke={2.4} /></button>
            </div>
          </div>
        </Option>
        <Option id="list" mode={mode} onPick={() => { setMode("list"); router.push("/m/start/items/list"); }} icon={<Icon name="grid" size={19} />} title="Pick from a ready list" sub={listCount ? `${listCount} items picked · tap to change` : "Breads, buns, cakes and rusks with usual rates."} />
      </div>
    </StepShell>
  );
}

function Option({ id, mode, onPick, icon, title, sub, children }: { id: Mode; mode: Mode; onPick: () => void; icon: React.ReactNode; title: string; sub: string; children?: React.ReactNode }) {
  return (
    <div className={cn("rounded-[22px] border-2 bg-white p-3.5 transition-colors", mode === id ? "border-[#FAC02E]" : "border-[#ECE8E0]")}>
      <button type="button" aria-pressed={mode === id} onClick={onPick}
        className="m-press flex w-full items-center gap-3 text-left">
        <span className={cn("grid size-11 shrink-0 place-items-center rounded-[14px]", mode === id ? "bg-[#FFF1C9] text-[#9E6105]" : "bg-[#F5F3EF] text-[#4A4E57]")}>{icon}</span>
        <span className="min-w-0 flex-1"><span className="block text-[15px] font-bold text-[#171A1F]">{title}</span><span className="block text-[12.5px] leading-snug text-[#6B6F76]">{sub}</span></span>
        {id === "list" ? <Icon name="chev" size={18} className="text-[#8A8E96]" />
          : <span className={cn("grid size-5 shrink-0 place-items-center rounded-full border-2", mode === id ? "border-[#FAC02E] bg-[#FAC02E]" : "border-[#CFC8B8]")}>{mode === id && <span className="size-2 rounded-full bg-white" />}</span>}
      </button>
      {mode === id && children}
    </div>
  );
}
