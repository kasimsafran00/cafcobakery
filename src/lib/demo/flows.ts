/**
 * Sample data for the task and detail screens (Figma "CAFCO flow / …" frames in 1086:3105).
 * Records that the designs show are copied exactly; the rest follow the same pattern.
 */
import { BILLS_WEEK, CUSTOMERS, DROPS, PURCHASE_ORDERS, RECENT_PAYMENTS, REPORT_TILES, STAFF, SUPPLIER_DUES, type Bill } from "./screens";

export const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const rupees = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

/* ───────── Price list (used by New bill and bill detail) ───────── */

export type PriceItem = { name: string; unit: string; rate: number };
export const PRICE_LIST: PriceItem[] = [
  { name: "Milk Bread", unit: "pcs", rate: 40 },
  { name: "Bun", unit: "pcs", rate: 15 },
  { name: "Sandwich loaf", unit: "pcs", rate: 45 },
  { name: "Cake (Assorted)", unit: "kg", rate: 500 },
  { name: "Rusk", unit: "packs", rate: 50 },
  { name: "Brown Bread", unit: "pcs", rate: 50 },
  { name: "Fruit Bread", unit: "pcs", rate: 55 },
  { name: "Cream Bun", unit: "pcs", rate: 20 },
  { name: "Croissant", unit: "pcs", rate: 35 },
  { name: "Veg Puff", unit: "pcs", rate: 18 },
  { name: "Egg Puff", unit: "pcs", rate: 22 },
  { name: "Donut", unit: "pcs", rate: 30 },
  { name: "Butter Cookies", unit: "packs", rate: 80 },
  { name: "Plum Cake", unit: "kg", rate: 450 },
  { name: "Pizza Base", unit: "pcs", rate: 25 },
];

/* ───────── Bills ───────── */

export type BillLine = { item: string; qty: string; rate: number; amount: number };
export type BillDetail = Bill & { terms: string; by: string; lines: BillLine[]; moreCount: number; moreAmount: number; gst: number };

const DRIVER_OF: Record<string, string> = { "Mavoor Road": "Arun · Route 2", "Beach Road": "Ravi · Route 1", Palayam: "Ravi · Route 1", Nadakkavu: "Sajid · Route 3", Mananchira: "Arun · Route 2", Kallai: "Sajid · Route 3", Feroke: "Ravi · Route 1" };

export function billDetail(no: string): BillDetail | null {
  const b = BILLS_WEEK.find((x) => slug(x.no) === slug(no));
  if (!b) return null;
  const c = CUSTOMERS.find((x) => x.name === b.customer);
  const terms = c?.paysIn === "On delivery" ? "Pay on delivery" : "15 days credit";
  const by = DRIVER_OF[c?.area ?? ""] ?? "Arun · Route 2";
  const gst = Math.round((b.amount * 5) / 105);
  if (b.no === "#BIL-1052") {
    return {
      ...b,
      terms,
      by: "Arun · Route 2",
      gst: 594,
      moreCount: 14,
      moreAmount: 1480,
      lines: [
        { item: "Milk Bread", qty: "120 pcs", rate: 40, amount: 4800 },
        { item: "Bun", qty: "160 pcs", rate: 15, amount: 2400 },
        { item: "Sandwich loaf", qty: "40 pcs", rate: 45, amount: 1800 },
        { item: "Cake (Assorted)", qty: "4 kg", rate: 500, amount: 2000 },
      ],
    };
  }
  // Split the bill over the price list so every line and the total agree.
  const shares = [0.4, 0.22, 0.16];
  const lines = PRICE_LIST.slice(0, Math.min(3, b.items)).map((p, i) => {
    const q = Math.max(1, Math.floor((b.amount * shares[i]) / p.rate));
    return { item: p.name, qty: `${q} ${p.unit}`, rate: p.rate, amount: q * p.rate };
  });
  const used = lines.reduce((s, l) => s + l.amount, 0);
  return { ...b, terms, by, gst, lines, moreCount: Math.max(0, b.items - lines.length), moreAmount: b.amount - used };
}

/* ───────── Purchase orders and suppliers ───────── */

export const SUPPLIERS = [
  { name: "Malabar Mills", supplies: "Flour & grains", phone: "+91 495 276 1180", terms: "15 days" },
  { name: "Kerala Sugars", supplies: "Sugar", phone: "+91 495 241 7720", terms: "15 days" },
  { name: "Milma Dairy", supplies: "Butter, cream & milk", phone: "+91 495 237 0420", terms: "15 days" },
  { name: "Bake Supplies Co.", supplies: "Yeast, cocoa & salt", phone: "+91 98470 31125", terms: "Pay on delivery" },
  { name: "PackRight", supplies: "Boxes, bags & labels", phone: "+91 97450 60218", terms: "7 days" },
].map((s) => {
  const due = SUPPLIER_DUES.find((d) => d.name === s.name)!;
  return { ...s, due: due.amount, note: due.note };
});

export function supplierDetail(id: string) {
  const s = SUPPLIERS.find((x) => slug(x.name) === id);
  if (!s) return null;
  const orders = PURCHASE_ORDERS.filter((p) => p.supplier === s.name).slice(0, 3);
  const extra =
    s.name === "Malabar Mills"
      ? [{ no: "PO-0207", date: "24 Nov", status: "Due 8 Dec", amount: 12400 }]
      : [];
  const rows = [
    ...orders.map((o) => ({ no: o.no, date: poDate(o.no), status: o.status === "RECEIVED" ? "Received" : o.status === "DRAFT" ? "Draft" : o.status === "SENT" ? "Sent" : "Arriving", amount: o.amount })),
    ...extra,
  ].slice(0, 3);
  return { ...s, rows };
}

const PO_DATES: Record<string, string> = { "PO-0219": "3 Dec", "PO-0218": "3 Dec", "PO-0217": "2 Dec", "PO-0216": "2 Dec", "PO-0215": "1 Dec", "PO-0214": "2 Dec", "PO-0213": "1 Dec", "PO-0212": "30 Nov" };
export const poDate = (no: string) => PO_DATES[no] ?? `${Math.max(1, 28 - (219 - Number(no.slice(3))) % 27)} Nov`;

export function poDetail(id: string) {
  const p = PURCHASE_ORDERS.find((x) => slug(x.no) === id);
  if (!p) return null;
  const [what, qtyText] = p.items.split(" · ");
  const n = Number((qtyText ?? "1").replace(/[^0-9]/g, "")) || 1;
  const unit = (qtyText ?? "").replace(/[0-9,\s]/g, "") || "units";
  const lines =
    p.no === "PO-0219"
      ? [{ item: "All-purpose flour (50 kg)", qty: "8 bags", rate: 1150, amount: 9200 }]
      : [{ item: what, qty: `${n.toLocaleString("en-IN")} ${unit}`, rate: Math.round(p.amount / n), amount: p.amount }];
  const s = SUPPLIERS.find((x) => x.name === p.supplier);
  return { ...p, ordered: `${poDate(p.no)} 2026`, terms: s?.terms === "15 days" ? "15 days credit" : s?.terms ?? "15 days credit", lines };
}

/* ───────── Customers ───────── */

export function customerDetail(id: string) {
  const c = CUSTOMERS.find((x) => slug(x.name) === id);
  if (!c) return null;
  const bills =
    c.name === "Hotel Paragon"
      ? [
          { no: "#BIL-1052", date: "5 Dec", status: "Paid", amount: 12480 },
          { no: "#BIL-1040", date: "3 Dec", status: "Due", amount: 9860 },
          { no: "#BIL-1029", date: "1 Dec", status: "Due", amount: 11540 },
          { no: "#BIL-1017", date: "28 Nov", status: "Paid", amount: 10920 },
        ]
      : BILLS_WEEK.filter((b) => b.customer === c.name)
          .slice(0, 4)
          .map((b) => ({ no: b.no, date: b.date.split(",")[0], status: b.status === "PAID" ? "Paid" : b.status === "DUE" ? "Due" : "Overdue", amount: b.amount }));
  return { ...c, bills };
}

/* ───────── Deliveries ───────── */

const LOADS: Record<string, { item: string; qty: string; rate: number; amount: number }[]> = {
  "Rahman Bakery": [
    { item: "Milk Bread", qty: "30 pcs", rate: 40, amount: 1200 },
    { item: "Bun", qty: "50 pcs", rate: 15, amount: 750 },
    { item: "Rusk", qty: "10 packs", rate: 50, amount: 500 },
  ],
};
const CONTACTS: Record<string, string> = { "Rahman Bakery": "+91 98471 22018" };

export function deliveryDetail(id: string) {
  const d = DROPS.find((x) => String(x.stop) === id);
  if (!d) return null;
  const total = Number(d.load.split("₹")[1].replace(/,/g, ""));
  const vehicle = d.driver === "Arun" ? "Van KL-11-4421" : d.driver === "Ravi" ? "Van KL-11-2290" : "Bike";
  const c = CUSTOMERS.find((x) => x.name === d.customer);
  let lines = LOADS[d.customer];
  if (!lines) {
    const milk = Math.floor((total * 0.5) / 40);
    const bun = Math.floor((total * 0.3) / 15);
    const rest = total - milk * 40 - bun * 15;
    lines = [
      { item: "Milk Bread", qty: `${milk} pcs`, rate: 40, amount: milk * 40 },
      { item: "Bun", qty: `${bun} pcs`, rate: 15, amount: bun * 15 },
      { item: "Other items", qty: `${Math.max(1, Number(d.load.split(" ")[0]) - 2)} lines`, rate: 0, amount: rest },
    ];
  }
  return { ...d, total, vehicle, contact: CONTACTS[d.customer] ?? c?.phone ?? "—", lines };
}

/* ───────── Staff ───────── */

const STAFF_INFO: Record<string, { phone: string; joined: string; pay: number }> = {
  "Arun Kumar": { phone: "+91 98950 44120", joined: "Mar 2024", pay: 24000 },
  "Ravi Menon": { phone: "+91 94461 20877", joined: "Jul 2024", pay: 23000 },
  "Sajid P.": { phone: "+91 90374 55102", joined: "Jan 2025", pay: 19000 },
  "Fathima T.": { phone: "+91 98466 31209", joined: "Nov 2023", pay: 32000 },
  "Joseph O.": { phone: "+91 97441 87014", joined: "Feb 2024", pay: 24000 },
  Nisha: { phone: "+91 95390 64418", joined: "May 2024", pay: 18000 },
  Shibu: { phone: "+91 98952 11730", joined: "Sep 2024", pay: 22000 },
  Reshma: { phone: "+91 94003 52961", joined: "Aug 2025", pay: 16000 },
};
const DAYS = ["Tue, 1 Dec", "Wed, 2 Dec", "Thu, 3 Dec", "Fri, 4 Dec", "Sat, 5 Dec"];

export function staffDetail(id: string) {
  const p = STAFF.find((x) => slug(x.name) === id);
  if (!p) return null;
  const info = STAFF_INFO[p.name];
  const start = p.shift === "—" ? null : p.shift.split(" – ");
  const rows =
    p.name === "Arun Kumar"
      ? [
          ["Tue, 1 Dec", "5:58 AM", "2:04 PM", "8.1 h"],
          ["Wed, 2 Dec", "6:02 AM", "2:00 PM", "8.0 h"],
          ["Thu, 3 Dec", "5:55 AM", "2:10 PM", "8.3 h"],
          ["Fri, 4 Dec", "6:00 AM", "1:58 PM", "8.0 h"],
          ["Sat, 5 Dec", "5:57 AM", "On shift", "—"],
        ]
      : DAYS.map((d, i) => (p.week[i] === "p" && start ? [d, start[0], i === 4 ? "On shift" : start[1], i === 4 ? "—" : "8.0 h"] : [d, "—", "—", p.status === "ON LEAVE" ? "Leave" : "Off"]));
  const present = p.week.slice(0, 5).filter((w) => w === "p").length;
  const hours = rows.reduce((s, r) => s + (parseFloat(r[3]) || 0), 0);
  return { ...p, ...info, rows, present, hours: `${hours.toFixed(1)} h` };
}

/* ───────── Collections ───────── */

export const PAYMENT_HISTORY = RECENT_PAYMENTS.map((p) => ({ name: p.name, note: p.note.replace(" · ", " • "), amount: p.amount }));

/* ───────── Reports ───────── */

export const REPORT_DETAILS: Record<string, { title: string; value: string; lines: [string, string][]; note: string }> = {
  sales: { title: "Sales", value: "₹4.86Cr", lines: [["Revenue", "₹4.86Cr"], ["Cost", "₹3.69Cr"], ["Profit", "₹1.17Cr"], ["Best month", "November"]], note: "Figures cover 1 Jun – 30 Nov 2026." },
  "profit-loss": { title: "Profit & loss", value: "₹1.17Cr", lines: [["Revenue", "₹4.86Cr"], ["Cost", "₹3.69Cr"], ["Margin", "24.1%"], ["Best month", "November (28.2%)"]], note: "Figures cover 1 Jun – 30 Nov 2026." },
  "stock-movement": { title: "Stock movement", value: "142 items", lines: [["Received", "96 items"], ["Used in baking", "118 items"], ["Low now", "6 items"], ["Out of stock", "2 items"]], note: "Counted from purchase receipts and daily baking logs, 1 Jun – 30 Nov 2026." },
  purchases: { title: "Purchases", value: "₹1.21Cr", lines: [["Orders", "214"], ["Suppliers", "5"], ["Top supplier", "Malabar Mills"], ["Owed now", "₹38,200"]], note: "Figures cover 1 Jun – 30 Nov 2026." },
  "customer-dues": { title: "Customer dues", value: "₹86,420", lines: [["Overdue", "₹32,600"], ["Due this week", "₹33,770"], ["Customers owing", "6"], ["Oldest", "12 days late"]], note: "Balances as of today, 8 Dec 2026." },
  "gst-summary": { title: "GST summary", value: "₹24.3L", lines: [["Output GST", "₹24.3L"], ["Input credit", "₹6.1L"], ["Net payable", "₹18.2L"], ["Rate", "5% on bakery goods"]], note: "Figures cover 1 Jun – 30 Nov 2026." },
};
export const reportSlug = (name: string) => slug(name.replace("&", ""));
export const REPORTS = REPORT_TILES.map((t) => reportSlug(t.name));

/* ───────── Notifications ───────── */

export type Note = { title: string; text: string; cat: "Inventory" | "Collections" | "Reports" | "Purchases" | "Business updates"; when: string; day: "Today" | "Yesterday"; href: string };
export const NOTIFICATIONS: Note[] = [
  { title: "Low stock: Breads, Buns and Cakes", text: "Breads: 4 bags / 10  ·  Buns: 6 bags / 12  ·  Cakes: 3 packs / 8", cat: "Inventory", when: "5 min ago", day: "Today", href: "/inventory" },
  { title: "₹32,600 in customer payments is overdue", text: "Sunrise owes ₹18,600 and Green Mart owes ₹14,000.", cat: "Collections", when: "18 min ago", day: "Today", href: "/collections" },
  { title: "City Bakers has a payment due today", text: "Bill #BIL-1036 has an outstanding balance of ₹9,250.", cat: "Collections", when: "1 hour ago", day: "Today", href: "/collections/record?customer=City%20Bakers" },
  { title: "Your daily sales summary is ready", text: "₹2,84,650 in sales so far — 71% of your ₹4,00,000 daily target.", cat: "Reports", when: "2 hours ago", day: "Today", href: "/dashboard" },
  { title: "Purchase summary available", text: "Review your purchase spend and compare it with the previous period.", cat: "Purchases", when: "Yesterday", day: "Yesterday", href: "/purchases" },
  { title: "Your monthly business overview is ready", text: "See sales trends, top-selling products and customer activity in Reports.", cat: "Business updates", when: "Yesterday", day: "Yesterday", href: "/reports" },
];
