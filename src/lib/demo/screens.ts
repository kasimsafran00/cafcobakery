/** Sample data for the owner screens, taken from the final desktop designs (Figma 1086:3105). Replace with API calls. */

/* ───────── Sales & bills ───────── */

export type BillStatus = "PAID" | "DUE" | "OVERDUE";
export type Bill = { no: string; customer: string; date: string; items: number; amount: number; status: BillStatus };

const BILL_CUSTOMERS = ["Hotel Paragon", "Sunrise", "Crown Foods", "K.R Bakery", "Green Mart", "City Bakers", "Al Noor Stores", "New Star Bakery"];
const BILL_FIRST: Bill[] = [
  { no: "#BIL-1052", customer: "Hotel Paragon", date: "5 Dec, 10:42 AM", items: 18, amount: 12480, status: "PAID" },
  { no: "#BIL-1051", customer: "Sunrise", date: "5 Dec, 9:15 AM", items: 9, amount: 6300, status: "DUE" },
  { no: "#BIL-1050", customer: "Crown Foods", date: "5 Dec, 8:30 AM", items: 14, amount: 2874, status: "PAID" },
  { no: "#BIL-1049", customer: "K.R Bakery", date: "4 Dec, 7:55 AM", items: 6, amount: 3120, status: "OVERDUE" },
  { no: "#BIL-1048", customer: "Green Mart", date: "4 Dec, 7:20 AM", items: 11, amount: 7860, status: "PAID" },
  { no: "#BIL-1047", customer: "City Bakers", date: "3 Dec, 6:45 AM", items: 8, amount: 9250, status: "DUE" },
  { no: "#BIL-1046", customer: "Al Noor Stores", date: "3 Dec, 6:30 AM", items: 5, amount: 1450, status: "PAID" },
  { no: "#BIL-1045", customer: "New Star Bakery", date: "2 Dec, 6:10 AM", items: 12, amount: 1980, status: "PAID" },
];
/** 214 bills this week: the first eight are the design's, the rest follow the same pattern. */
export const BILLS_WEEK: Bill[] = [
  ...BILL_FIRST,
  ...Array.from({ length: 206 }, (_, i): Bill => {
    const n = 1044 - i;
    const day = 2 - Math.floor(i / 40);
    const status: BillStatus = i % 17 === 3 ? "OVERDUE" : i % 8 === 5 ? "DUE" : "PAID";
    return {
      no: `#BIL-${n}`,
      customer: BILL_CUSTOMERS[(i * 3) % BILL_CUSTOMERS.length],
      date: `${day > 0 ? day : 30 + day} ${day > 0 ? "Dec" : "Nov"}, ${6 + (i % 5)}:${String((i * 7) % 60).padStart(2, "0")} AM`,
      items: 4 + ((i * 5) % 16),
      amount: 1200 + ((i * 1373) % 11800),
      status,
    };
  }),
];

export const DAILY_SALES = [
  { d: "M", h: 66 },
  { d: "T", h: 74 },
  { d: "W", h: 58 },
  { d: "T", h: 96 },
  { d: "F", h: 79 },
  { d: "S", h: 86 },
  { d: "S", h: 114 },
];

export const TOP_CUSTOMERS = [
  { name: "Hotel Paragon", bills: 12, amount: 64200 },
  { name: "Crown Foods", bills: 9, amount: 41850 },
  { name: "Green Mart", bills: 11, amount: 38900 },
  { name: "Sunrise", bills: 6, amount: 31400 },
  { name: "K.R Bakery", bills: 7, amount: 24600 },
  { name: "City Bakers", bills: 5, amount: 22150 },
  { name: "Al Noor Stores", bills: 8, amount: 18300 },
];

/* ───────── Purchases ───────── */

export type PoStatus = "DRAFT" | "SENT" | "ARRIVING" | "RECEIVED";
export type PurchaseOrder = { no: string; supplier: string; items: string; amount: number; expected: string; status: PoStatus };

const PO_FIRST: PurchaseOrder[] = [
  { no: "PO-0219", supplier: "Malabar Mills", items: "All-purpose flour · 8 bags", amount: 9200, expected: "Thu, 10 Dec", status: "ARRIVING" },
  { no: "PO-0218", supplier: "Bake Supplies Co.", items: "Yeast, cocoa · 20 packs", amount: 8800, expected: "Thu, 10 Dec", status: "ARRIVING" },
  { no: "PO-0217", supplier: "Kerala Sugars", items: "Caster sugar · 6 bags", amount: 11400, expected: "Wed, 9 Dec", status: "SENT" },
  { no: "PO-0216", supplier: "Milma Dairy", items: "Butter blocks · 4", amount: 9000, expected: "Tue, 8 Dec", status: "ARRIVING" },
  { no: "PO-0215", supplier: "PackRight", items: "Cake boxes · 100 pcs", amount: 4050, expected: "—", status: "DRAFT" },
  { no: "PO-0214", supplier: "Malabar Mills", items: "Whole wheat flour · 10 bags", amount: 13200, expected: "2 Dec", status: "RECEIVED" },
  { no: "PO-0213", supplier: "Milma Dairy", items: "Fresh cream · 30 packs", amount: 6300, expected: "1 Dec", status: "RECEIVED" },
  { no: "PO-0212", supplier: "PackRight", items: "Bread bags · 2,000 pcs", amount: 2400, expected: "30 Nov", status: "RECEIVED" },
];
const PO_MORE = ["Malabar Mills", "Milma Dairy", "Kerala Sugars", "PackRight", "Bake Supplies Co."];
export const PURCHASE_ORDERS: PurchaseOrder[] = [
  ...PO_FIRST,
  ...Array.from({ length: 30 }, (_, i): PurchaseOrder => ({
    no: `PO-0${211 - i}`,
    supplier: PO_MORE[i % PO_MORE.length],
    items: ["Maida · 6 bags", "Milk powder · 2 bags", "Sugar · 8 bags", "Labels · 4 rolls", "Salt · 20 packs"][i % 5],
    amount: 2200 + ((i * 1471) % 12000),
    expected: `${29 - (i % 28)} Nov`,
    status: i === 0 || i === 9 ? "DRAFT" : "RECEIVED",
  })),
];

export const ARRIVING = [
  { day: "Tue 8", supplier: "Milma Dairy", amount: 9000 },
  { day: "Thu 10", supplier: "Malabar Mills", amount: 9200 },
  { day: "Thu 10", supplier: "Bake Supplies Co.", amount: 8800 },
  { day: "Thu 10", supplier: "Kerala Sugars", amount: 11400 },
];

export const SUPPLIER_DUES = [
  { name: "Malabar Mills", note: "Due 8 Dec", amount: 12400 },
  { name: "Kerala Sugars", note: "Due 12 Dec", amount: 11400 },
  { name: "Milma Dairy", note: "Due 15 Dec", amount: 9000 },
  { name: "Bake Supplies Co.", note: "Paid on delivery", amount: 5400 },
  { name: "PackRight", note: "Draft order, nothing due", amount: 0 },
];

/* ───────── Customers ───────── */

export type CustomerType = "Hotel" | "Café" | "Retail";
export type Customer = {
  name: string;
  area: string;
  type: CustomerType;
  orders: number;
  last: string;
  balance: number;
  status: "ACTIVE" | "CREDIT HOLD";
  phone: string;
  delivery: string;
  since: string;
  lifetime: string;
  paysIn: string;
  creditLimit: number;
  usual: { item: string; qty: string }[];
};

const USUAL = [
  { item: "Milk Bread", qty: "60 pcs" },
  { item: "Bun", qty: "40 pcs" },
  { item: "Cake (Assorted)", qty: "2 kg" },
];

export const CUSTOMERS: Customer[] = [
  { name: "Hotel Paragon", area: "Mavoor Road", type: "Hotel", orders: 24, last: "Today", balance: 21400, status: "ACTIVE", phone: "+91 98470 12345", delivery: "Delivery 6:30 AM · Route 2", since: "Customer since Jan 2024", lifetime: "₹6.2L", paysIn: "5 days", creditLimit: 50000, usual: USUAL },
  { name: "Crown Foods", area: "Beach Road", type: "Retail", orders: 18, last: "Today", balance: 0, status: "ACTIVE", phone: "+91 98951 22018", delivery: "Delivery 7:00 AM · Route 1", since: "Customer since Mar 2024", lifetime: "₹3.9L", paysIn: "On delivery", creditLimit: 30000, usual: [{ item: "Milk Bread", qty: "40 pcs" }, { item: "Rusk", qty: "12 packs" }] },
  { name: "Green Mart", area: "Palayam", type: "Retail", orders: 16, last: "Yesterday", balance: 14000, status: "CREDIT HOLD", phone: "+91 97440 55120", delivery: "Delivery 7:20 AM · Route 1", since: "Customer since Aug 2024", lifetime: "₹2.8L", paysIn: "14 days", creditLimit: 15000, usual: [{ item: "Bun", qty: "50 pcs" }, { item: "Milk Bread", qty: "30 pcs" }] },
  { name: "Sunrise", area: "Beach Road", type: "Café", orders: 12, last: "Today", balance: 18600, status: "CREDIT HOLD", phone: "+91 94470 88321", delivery: "Delivery 8:00 AM · Route 1", since: "Customer since Feb 2025", lifetime: "₹1.9L", paysIn: "12 days", creditLimit: 20000, usual: [{ item: "Croissant", qty: "30 pcs" }, { item: "Cake (Assorted)", qty: "3 kg" }] },
  { name: "K.R Bakery", area: "Nadakkavu", type: "Retail", orders: 11, last: "4 Dec", balance: 3120, status: "ACTIVE", phone: "+91 90370 41256", delivery: "Delivery 7:40 AM · Route 3", since: "Customer since Jun 2024", lifetime: "₹1.6L", paysIn: "6 days", creditLimit: 15000, usual: [{ item: "Milk Bread", qty: "25 pcs" }, { item: "Bun", qty: "25 pcs" }] },
  { name: "City Bakers", area: "Mananchira", type: "Café", orders: 9, last: "3 Dec", balance: 9250, status: "ACTIVE", phone: "+91 98460 77812", delivery: "Delivery 7:00 AM · Route 2", since: "Customer since Oct 2024", lifetime: "₹1.2L", paysIn: "7 days", creditLimit: 20000, usual: [{ item: "Plum Cake", qty: "10 pcs" }, { item: "Bun", qty: "30 pcs" }] },
  { name: "Al Noor Stores", area: "Kallai", type: "Retail", orders: 8, last: "3 Dec", balance: 0, status: "ACTIVE", phone: "+91 95620 33190", delivery: "Delivery 6:45 AM · Route 3", since: "Customer since Dec 2024", lifetime: "₹0.9L", paysIn: "On delivery", creditLimit: 10000, usual: [{ item: "Milk Bread", qty: "20 pcs" }] },
  { name: "New Star Bakery", area: "Feroke", type: "Café", orders: 6, last: "2 Dec", balance: 1980, status: "ACTIVE", phone: "+91 97470 66024", delivery: "Delivery 6:10 AM · Route 1", since: "Customer since Apr 2025", lifetime: "₹0.6L", paysIn: "4 days", creditLimit: 10000, usual: [{ item: "Rusk", qty: "8 packs" }, { item: "Bun", qty: "20 pcs" }] },
];

/* ───────── Collections ───────── */

export type Due = { name: string; area: string; bills: number; oldest: string; amount: number; status: "OVERDUE" | "DUE"; overdue: boolean };
export const OWING: Due[] = [
  { name: "Sunrise", area: "Beach Road", bills: 2, oldest: "12 days late", amount: 18600, status: "OVERDUE", overdue: true },
  { name: "Green Mart", area: "Palayam", bills: 1, oldest: "8 days late", amount: 14000, status: "OVERDUE", overdue: true },
  { name: "Hotel Paragon", area: "Mavoor Road", bills: 3, oldest: "Due in 3 days", amount: 21400, status: "DUE", overdue: false },
  { name: "City Bakers", area: "Mananchira", bills: 1, oldest: "Due today", amount: 9250, status: "DUE", overdue: false },
  { name: "K.R Bakery", area: "Nadakkavu", bills: 1, oldest: "Due 9 Dec", amount: 3120, status: "DUE", overdue: false },
  { name: "New Star Bakery", area: "Feroke", bills: 1, oldest: "Due 11 Dec", amount: 1980, status: "DUE", overdue: false },
];

export const PROMISED_TODAY = [
  { name: "City Bakers", note: "Cash with Arun · 7:00 AM", amount: 9250 },
  { name: "K.R Bakery", note: "UPI by noon", amount: 3120 },
  { name: "Hotel Paragon", note: "Cheque · part payment", amount: 11480 },
];

export const RECENT_PAYMENTS = [
  { name: "Crown Foods", note: "UPI · 5 Dec", amount: 12874 },
  { name: "Al Noor Stores", note: "Cash · 4 Dec", amount: 6450 },
  { name: "Green Mart", note: "Cash · 3 Dec", amount: 8200 },
  { name: "Sunrise", note: "UPI · 28 Nov", amount: 10000 },
];

/* ───────── Deliveries ───────── */

export type DropStatus = "ON ROUTE" | "PENDING" | "DELIVERED";
export type Drop = { stop: number; customer: string; area: string; driver: string; window: string; load: string; status: DropStatus };
export const DROPS: Drop[] = [
  { stop: 9, customer: "Rahman Bakery", area: "Main Road", driver: "Arun", window: "11:30–12:00", load: "3 items · ₹2,450", status: "ON ROUTE" },
  { stop: 10, customer: "Crown Foods", area: "Beach Road", driver: "Arun", window: "12:00–12:30", load: "14 items · ₹2,874", status: "PENDING" },
  { stop: 11, customer: "New Star Bakery", area: "Feroke", driver: "Ravi", window: "12:15–12:45", load: "12 items · ₹1,980", status: "PENDING" },
  { stop: 8, customer: "Hotel Paragon", area: "Mavoor Road", driver: "Arun", window: "10:45 AM", load: "18 items · ₹12,480", status: "DELIVERED" },
  { stop: 7, customer: "Sunrise", area: "Beach Road", driver: "Sajid", window: "10:10 AM", load: "9 items · ₹6,300", status: "DELIVERED" },
  { stop: 6, customer: "Green Mart", area: "Palayam", driver: "Ravi", window: "9:40 AM", load: "11 items · ₹7,860", status: "DELIVERED" },
  { stop: 5, customer: "City Bakers", area: "Mananchira", driver: "Sajid", window: "9:05 AM", load: "8 items · ₹9,250", status: "DELIVERED" },
  { stop: 4, customer: "K.R Bakery", area: "Nadakkavu", driver: "Ravi", window: "8:30 AM", load: "6 items · ₹3,120", status: "DELIVERED" },
  { stop: 3, customer: "Al Noor Stores", area: "Kallai", driver: "Sajid", window: "7:50 AM", load: "5 items · ₹1,450", status: "DELIVERED" },
  { stop: 2, customer: "Fresh Basket", area: "Mavoor Road", driver: "Arun", window: "7:15 AM", load: "7 items · ₹2,100", status: "DELIVERED" },
  { stop: 1, customer: "Nila Bakery", area: "Feroke", driver: "Ravi", window: "6:40 AM", load: "10 items · ₹3,600", status: "DELIVERED" },
  { stop: 12, customer: "City Mart", area: "Palayam", driver: "Sajid", window: "12:45–1:15", load: "6 items · ₹1,840", status: "PENDING" },
];

export const DRIVERS_ON_ROUTE = [
  { name: "Arun", route: "Route 2 · Van KL-11-4421", done: 8, total: 13 },
  { name: "Ravi", route: "Route 1 · Van KL-11-2290", done: 6, total: 8 },
  { name: "Sajid", route: "Route 3 · Bike", done: 3, total: 5 },
];

export const ATTENTION = [
  { tone: "amber" as const, title: "Rahman Bakery asked to move to 12:30", sub: "Arun is 10 min away" },
  { tone: "red" as const, title: "K.R Bakery shop closed at 9:20 AM", sub: "Reschedule to tomorrow" },
];

/* ───────── Staff ───────── */

export type StaffGroup = "Bakers" | "Delivery" | "Counter";
export type Person = { name: string; role: string; group: StaffGroup; shift: string; week: ("p" | "a" | "n")[]; status: "ON SHIFT" | "ON LEAVE" };
export const STAFF: Person[] = [
  { name: "Arun Kumar", role: "Delivery driver", group: "Delivery", shift: "6:00 AM – 2:00 PM", week: ["p", "p", "p", "p", "p", "p", "a"], status: "ON SHIFT" },
  { name: "Ravi Menon", role: "Delivery driver", group: "Delivery", shift: "6:00 AM – 2:00 PM", week: ["p", "p", "p", "p", "p", "a", "a"], status: "ON SHIFT" },
  { name: "Sajid P.", role: "Delivery (bike)", group: "Delivery", shift: "7:00 AM – 3:00 PM", week: ["p", "p", "a", "p", "p", "p", "a"], status: "ON SHIFT" },
  { name: "Fathima T.", role: "Head baker", group: "Bakers", shift: "3:00 AM – 11:00 AM", week: ["p", "p", "p", "p", "p", "p", "p"], status: "ON SHIFT" },
  { name: "Joseph O.", role: "Baker", group: "Bakers", shift: "3:00 AM – 11:00 AM", week: ["p", "p", "p", "p", "p", "p", "a"], status: "ON SHIFT" },
  { name: "Nisha", role: "Counter & billing", group: "Counter", shift: "8:00 AM – 5:00 PM", week: ["p", "p", "p", "p", "p", "a", "a"], status: "ON SHIFT" },
  { name: "Shibu", role: "Baker", group: "Bakers", shift: "—", week: ["p", "p", "a", "a", "a", "a", "a"], status: "ON LEAVE" },
  { name: "Reshma", role: "Counter", group: "Counter", shift: "—", week: ["p", "p", "p", "a", "a", "a", "a"], status: "ON LEAVE" },
];

export const SHIFTS = [
  { at: "3 AM", name: "Baking", who: "Fathima, Joseph", from: 0, to: 0.45 },
  { at: "6 AM", name: "Delivery runs", who: "Arun, Ravi", from: 0.35, to: 0.6 },
  { at: "7 AM", name: "Bike route", who: "Sajid", from: 0.4, to: 0.6 },
  { at: "8 AM", name: "Counter", who: "Nisha", from: 0.35, to: 0.8 },
];

export const LEAVE_REQUESTS = [
  { name: "Joseph O.", note: "12–13 Dec · family function" },
  { name: "Nisha", note: "20 Dec · 1 day" },
];

/* ───────── Reports ───────── */

export const REPORT_TILES = [
  { name: "Sales", value: "₹4.86Cr", chip: "+12%" },
  { name: "Profit & loss", value: "₹1.17Cr", chip: "+9%" },
  { name: "Stock movement", value: "142 items" },
  { name: "Purchases", value: "₹1.21Cr", chip: "+6%" },
  { name: "Customer dues", value: "₹86,420" },
  { name: "GST summary", value: "₹24.3L" },
];

/** Monthly revenue, cost and profit in ₹ lakh, Jun to Nov (December is still running). */
export const REVENUE_COST = [
  { m: "Jun", revenue: 71, cost: 56, profit: 15 },
  { m: "Jul", revenue: 74, cost: 57, profit: 17 },
  { m: "Aug", revenue: 70, cost: 55, profit: 15 },
  { m: "Sep", revenue: 82, cost: 62, profit: 20 },
  { m: "Oct", revenue: 86, cost: 65, profit: 21 },
  { m: "Nov", revenue: 103, cost: 74, profit: 29 },
];

export const SAVED_REPORTS = [
  { name: "November sales summary", meta: "PDF · 1 Dec" },
  { name: "GST return – November", meta: "Excel · 1 Dec" },
  { name: "Stock count 30 Nov", meta: "PDF · 30 Nov" },
  { name: "Customer dues aging", meta: "PDF · 28 Nov" },
];
