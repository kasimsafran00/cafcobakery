"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { AuthShell } from "@/components/onboarding/AuthShell";
import { BRANDS, SETUP_STEPS } from "@/components/onboarding/brands";
import { useGuard } from "@/components/onboarding/useGuard";
import { Button } from "@/components/ui/Button";
import { Alert, FormHeading, StepPills } from "@/components/ui/Feedback";
import { cn } from "@/components/ui/cn";
import * as api from "@/lib/onboarding/api";
import { CSV_TEMPLATE, formatRupees, parseProductsCsv, type ParseResult } from "@/lib/onboarding/csv";
import { useOnboarding } from "@/lib/onboarding/store";

const MAX_BYTES = 5 * 1024 * 1024;

export default function ProductsPage() {
  const ready = useGuard("business");
  if (!ready) return null;
  return <ProductsImport />;
}

function ProductsImport() {
  const router = useRouter();
  const { update } = useOnboarding();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<{ name: string; result: ParseResult } | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [loading, setLoading] = useState<"import" | "skip" | null>(null);

  async function handleFile(f: File | undefined) {
    setFileError(null);
    setSubmitError(null);
    if (!f) return;
    if (!/\.csv$/i.test(f.name)) {
      setFile(null);
      return setFileError(`"${f.name}" isn't a CSV file. Save your sheet as CSV and try again.`);
    }
    if (f.size > MAX_BYTES) {
      setFile(null);
      return setFileError("This file is larger than 5 MB. Split it into smaller files.");
    }
    const result = parseProductsCsv(await f.text());
    if (result.totalRows === 0 && result.errors.length === 0) {
      setFile(null);
      return setFileError("This file has no product rows.");
    }
    setFile({ name: f.name, result });
  }

  function downloadTemplate() {
    const url = URL.createObjectURL(new Blob([CSV_TEMPLATE], { type: "text/csv" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "cafco-products-template.csv" });
    a.click();
    URL.revokeObjectURL(url);
  }

  async function onContinue() {
    if (!file) {
      setSubmitError("Upload a CSV file first, or choose “Add products later”.");
      return;
    }
    if (file.result.products.length === 0) {
      setSubmitError("No rows could be imported. Fix the errors below and upload the file again.");
      return;
    }
    setLoading("import");
    try {
      await api.importProducts();
      update({ products: { items: file.result.products, fileName: file.name, skipped: false } });
      router.push("/onboarding/team");
    } catch {
      setSubmitError("Couldn't import your products. Check your connection and try again.");
      setLoading(null);
    }
  }

  async function onSkip() {
    setLoading("skip");
    update({ products: { items: [], fileName: null, skipped: true } });
    router.push("/onboarding/team");
  }

  const r = file?.result;

  return (
    <AuthShell brand={BRANDS.products} topRight={<span className="tracking-wide">STEP 3 OF 4</span>}>
      <div className="flex flex-col gap-3">
        <FormHeading
          title="Import your products"
          subtitle="Upload a CSV file to add your products and starting stock in one go."
        />
        <StepPills steps={SETUP_STEPS} current={2} />

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFile(e.dataTransfer.files[0]);
          }}
          className={cn(
            "flex min-h-[206px] flex-col items-center justify-center gap-2 rounded-xl border bg-[#fffdf7] px-5 py-5 text-center transition",
            dragging ? "border-2 border-dashed border-brand bg-brand-soft/60" : "border-[#dccb98]",
          )}
        >
          <div className="grid size-12 place-items-center rounded-full bg-brand-tint">
            <Image src="/icons/upload.svg" alt="" width={28} height={28} />
          </div>
          {file ? (
            <>
              <p className="max-w-full truncate text-base font-semibold text-ink">{file.name}</p>
              <p className="text-[13px] text-muted">
                {r!.totalRows} row{r!.totalRows === 1 ? "" : "s"} found
              </p>
            </>
          ) : (
            <>
              <p className="text-base font-semibold text-ink">Drag &amp; drop your CSV file here</p>
              <p className="text-[13px] text-muted">or choose a file from your device</p>
            </>
          )}
          <Button variant="outline" size="sm" className="border-[#d6c17e]" onClick={() => inputRef.current?.click()}>
            {file ? "Choose another file" : "Browse files"}
          </Button>
          <p className="text-[11px] text-muted">
            CSV files only ·{" "}
            <button type="button" onClick={downloadTemplate} className="font-semibold text-brand-ink underline underline-offset-2">
              Download template
            </button>
          </p>
          <input
            ref={inputRef}
            type="file"
            accept=".csv,text/csv"
            className="sr-only"
            aria-label="Upload products CSV"
            onChange={(e) => {
              handleFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </div>

        {fileError && <Alert tone="error">{fileError}</Alert>}

        {r && r.products.length > 0 && (
          <Alert tone="success" title={`${r.products.length} product${r.products.length === 1 ? "" : "s"} ready to import`}>
            <ul className="mt-1 space-y-0.5 text-[12px] text-ink">
              {r.products.slice(0, 3).map((p, i) => (
                <li key={i} className="flex justify-between gap-3">
                  <span className="truncate">
                    {p.name} <span className="text-muted">· {p.quantity} {p.unit}</span>
                  </span>
                  <span className="shrink-0">{formatRupees(p.wholesaleRate)}</span>
                </li>
              ))}
              {r.products.length > 3 && <li className="text-muted">+ {r.products.length - 3} more</li>}
            </ul>
          </Alert>
        )}

        {r && r.errors.length > 0 && (
          <Alert
            tone={r.products.length ? "info" : "error"}
            title={
              r.products.length
                ? `${r.errors.length} row${r.errors.length === 1 ? " has" : "s have"} problems and will be skipped`
                : "We couldn't read any products from this file"
            }
          >
            <ul className="mt-1 max-h-28 space-y-0.5 overflow-y-auto text-[12px]">
              {r.errors.slice(0, 8).map((e) => (
                <li key={`${e.row}-${e.message}`}>
                  <span className="font-semibold">Row {e.row}:</span> {e.message}
                </li>
              ))}
              {r.errors.length > 8 && <li>+ {r.errors.length - 8} more</li>}
            </ul>
          </Alert>
        )}

        {submitError && <Alert tone="error">{submitError}</Alert>}

        <Button fullWidth size="md" arrow onClick={onContinue} loading={loading === "import"} disabled={loading === "skip"}>
          {r && r.products.length ? `Import ${r.products.length} product${r.products.length === 1 ? "" : "s"}` : "Continue"}
        </Button>
        <Button variant="outline" size="md" fullWidth onClick={onSkip} disabled={!!loading}>
          Add products later
        </Button>
      </div>
    </AuthShell>
  );
}
