import Papa from "papaparse";
import type { Product } from "./types";

export const CSV_COLUMNS = [
  "product_name",
  "category",
  "unit",
  "wholesale_rate",
  "purchase_rate",
  "batch_no",
  "quantity",
  "expiry_date",
] as const;

const REQUIRED = ["product_name", "unit", "wholesale_rate", "quantity"] as const;

export const CSV_TEMPLATE = [
  CSV_COLUMNS.join(","),
  "Milk Bread 400g,Bread,packet,38.00,32.50,MB-1204,120,2026-12-06",
  "Sweet Bun,Bun,piece,8.00,6.25,SB-1203,300,2026-12-05",
  "Plum Cake 250g,Cake,piece,95.00,78.00,PC-1130,40,2027-01-15",
].join("\n");

export type RowError = { row: number; message: string };
export type ParseResult = { products: Product[]; errors: RowError[]; totalRows: number };

const toKey = (h: string) => h.trim().toLowerCase().replace(/[\s-]+/g, "_");

/** "38", "38.5", "₹1,250.00" → paise. Returns null for blank, NaN for invalid. */
function toPaise(v: string | undefined): number | null {
  const s = (v ?? "").replace(/[₹,\s]/g, "");
  if (!s) return null;
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return NaN;
  return Math.round(Number(s) * 100);
}

/** Accepts YYYY-MM-DD or DD-MM-YYYY / DD/MM/YYYY. Returns ISO date, null for blank, "" for invalid. */
function toIsoDate(v: string | undefined): string | null {
  const s = (v ?? "").trim();
  if (!s) return null;
  let y: number, m: number, d: number;
  let match = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (match) [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
  else if ((match = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/)))
    [d, m, y] = [Number(match[1]), Number(match[2]), Number(match[3])];
  else return "";
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return "";
  return date.toISOString().slice(0, 10);
}

export function parseProductsCsv(text: string): ParseResult {
  const parsed = Papa.parse<Record<string, string>>(text.replace(/^﻿/, ""), {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: toKey,
  });

  const headers = parsed.meta.fields ?? [];
  const missing = REQUIRED.filter((c) => !headers.includes(c));
  if (missing.length) {
    return {
      products: [],
      totalRows: parsed.data.length,
      errors: [{ row: 1, message: `Missing required column${missing.length > 1 ? "s" : ""}: ${missing.join(", ")}` }],
    };
  }

  const products: Product[] = [];
  const errors: RowError[] = [];

  parsed.data.forEach((r, i) => {
    const row = i + 2; // header is row 1
    const problems: string[] = [];
    const name = (r.product_name ?? "").trim();
    const unit = (r.unit ?? "").trim();
    const wholesale = toPaise(r.wholesale_rate);
    const purchase = toPaise(r.purchase_rate);
    const qtyRaw = (r.quantity ?? "").trim();
    const quantity = /^\d+$/.test(qtyRaw) ? Number(qtyRaw) : NaN;
    const expiry = toIsoDate(r.expiry_date);

    if (!name) problems.push("product name is empty");
    if (!unit) problems.push("unit is empty");
    if (wholesale === null) problems.push("wholesale rate is empty");
    else if (Number.isNaN(wholesale)) problems.push(`wholesale rate "${r.wholesale_rate}" is not a number`);
    if (purchase !== null && Number.isNaN(purchase)) problems.push(`purchase rate "${r.purchase_rate}" is not a number`);
    if (Number.isNaN(quantity)) problems.push(`quantity "${qtyRaw}" must be a whole number`);
    if (expiry === "") problems.push(`expiry date "${r.expiry_date}" should look like 2026-12-31`);

    if (problems.length) {
      errors.push({ row, message: problems.join("; ") });
      return;
    }
    products.push({
      name,
      category: (r.category ?? "").trim(),
      unit,
      wholesaleRate: wholesale as number,
      purchaseRate: purchase,
      batchNo: (r.batch_no ?? "").trim(),
      quantity,
      expiryDate: expiry,
    });
  });

  for (const e of parsed.errors) {
    if (e.row !== undefined) errors.push({ row: e.row + 2, message: e.message });
  }

  return { products, errors: errors.sort((a, b) => a.row - b.row), totalRows: parsed.data.length };
}

export function formatRupees(paise: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(
    paise / 100,
  );
}
