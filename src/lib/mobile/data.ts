/* Sample data for the owner mobile app (Figma "Owner App v2 • CAFCO style"). */

export const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
export const lakh = (n: number) => "₹" + (n / 100000).toFixed(n % 100000 === 0 ? 0 : 1) + "L";

export const TODAY = {
  sales: 48250,
  bills: 62,
  collected: 31400,
  collectedDelta: 6200,
  orders: 64,
  payments: 9,
  deliveriesLeft: 12,
  drivers: [
    { initials: "AR", bg: "#FFE2B8" },
    { initials: "RV", bg: "#E3E9FF" },
    { initials: "SJ", bg: "#E3F4EA" },
  ],
};

/** Daily sales for the trend chart (same numbers as the desktop dashboard). */
export const SALES_TREND = [198400, 236500, 221800, 212400, 268900, 261650, 284650];

export type Period = "Today" | "Weekly" | "Monthly";
export const SALES_PERIODS: Record<Period, { label: string; bars: { d: string; v: number }[]; total: number; prev: number; range: string }> = {
  Today: {
    label: "Bill value per hour",
    range: "Today, 9 Dec",
    total: 48250,
    prev: 43100,
    bars: [
      { d: "6a", v: 5200 }, { d: "8a", v: 9800 }, { d: "10a", v: 12400 }, { d: "12p", v: 8600 },
      { d: "2p", v: 6100 }, { d: "4p", v: 4300 }, { d: "6p", v: 1850 },
    ],
  },
  Weekly: {
    label: "Bill value per day",
    range: "1 Dec – 7 Dec, 2026",
    total: 342600,
    prev: 304800,
    bars: [
      { d: "Mon", v: 41000 }, { d: "Tue", v: 47000 }, { d: "Wed", v: 39000 }, { d: "Thu", v: 52000 },
      { d: "Fri", v: 62400 }, { d: "Sat", v: 58000 }, { d: "Sun", v: 27000 },
    ],
  },
  Monthly: {
    label: "Bill value per month",
    range: "Jun – Dec 2026",
    total: 1030000,
    prev: 860000,
    bars: [
      { d: "Jun", v: 690000 }, { d: "Jul", v: 710000 }, { d: "Aug", v: 740000 }, { d: "Sep", v: 700000 },
      { d: "Oct", v: 820000 }, { d: "Nov", v: 860000 }, { d: "Dec", v: 1030000 },
    ],
  },
};

export const TOP_SELLING = [
  { icon: "wheat", tone: "amber", name: "Milk Bread", qty: "1,240 packs", value: 49600 },
  { icon: "cake", tone: "violet", name: "Plum Cake", qty: "310 pcs", value: 43400 },
  { icon: "cookie", tone: "rust", name: "Rusk 200g", qty: "880 packs", value: 35200 },
] as const;

export type StockTab = "Low stock" | "Fast moving" | "Expiring";
export type StockRow = { icon: "wheat" | "cookie" | "cake" | "bag"; tone: Tone; name: string; left: number; need: number; tag: StockTab; unitPrice: number; note?: string };
export type Tone = "amber" | "rust" | "violet" | "blue" | "green" | "grey";
export const STOCK: StockRow[] = [
  { icon: "wheat", tone: "amber", name: "Milk Bread", left: 12, need: 50, tag: "Low stock", unitPrice: 38 },
  { icon: "wheat", tone: "rust", name: "Sandwich Bread", left: 8, need: 30, tag: "Low stock", unitPrice: 45 },
  { icon: "cookie", tone: "rust", name: "Rusk 200g", left: 18, need: 40, tag: "Low stock", unitPrice: 40 },
  { icon: "cake", tone: "violet", name: "Plum Cake", left: 9, need: 20, tag: "Low stock", unitPrice: 140 },
  { icon: "bag", tone: "blue", name: "Bun (pack of 6)", left: 22, need: 40, tag: "Low stock", unitPrice: 36 },
  { icon: "wheat", tone: "amber", name: "Milk Bread", left: 180, need: 0, tag: "Fast moving", unitPrice: 38, note: "1,240 sold this week" },
  { icon: "bag", tone: "blue", name: "Bun (pack of 6)", left: 140, need: 0, tag: "Fast moving", unitPrice: 36, note: "930 sold this week" },
  { icon: "cookie", tone: "rust", name: "Rusk 200g", left: 96, need: 0, tag: "Fast moving", unitPrice: 40, note: "880 sold this week" },
  { icon: "cake", tone: "violet", name: "Cream Cake", left: 14, need: 0, tag: "Expiring", unitPrice: 260, note: "Best before today 8 PM" },
  { icon: "wheat", tone: "amber", name: "Brown Bread", left: 22, need: 0, tag: "Expiring", unitPrice: 50, note: "Best before tomorrow" },
];

export type Bill = { no: string; date: string; amount: number; daysOld: number; dueInDays?: number };
export type Customer = {
  id: string;
  initials: string;
  bg: string;
  name: string;
  kind: string;
  area: string;
  phone: string;
  creditLimit: number;
  bills: Bill[];
  lastPaid: string;
  promised?: number;
};

export const CUSTOMERS: Customer[] = [
  {
    id: "sunrise", initials: "SU", bg: "#FFE2B8", name: "Sunrise Bakers", kind: "Café", area: "Beach Road, Calicut", phone: "+919847012001",
    creditLimit: 25000, lastPaid: "₹5,000 on 28 Nov by UPI",
    bills: [
      { no: "CAF-2026-1182", date: "18 Nov", amount: 6200, daysOld: 21 },
      { no: "CAF-2026-1197", date: "26 Nov", amount: 8600, daysOld: 13 },
      { no: "CAF-2026-1214", date: "3 Dec", amount: 3800, daysOld: 6, dueInDays: 2 },
    ],
  },
  {
    id: "green-mart", initials: "GM", bg: "#E3F4EA", name: "Green Mart", kind: "Retail", area: "Palayam, Calicut", phone: "+919847012002",
    creditLimit: 20000, lastPaid: "₹4,200 on 20 Nov by cash",
    bills: [
      { no: "CAF-2026-1150", date: "5 Nov", amount: 9000, daysOld: 34 },
      { no: "CAF-2026-1190", date: "22 Nov", amount: 5000, daysOld: 17 },
    ],
  },
  {
    id: "hotel-paragon", initials: "HP", bg: "#E3E9FF", name: "Hotel Paragon", kind: "Hotel", area: "Mavoor Road, Calicut", phone: "+919847012003",
    creditLimit: 50000, lastPaid: "₹12,480 on 2 Dec by bank", promised: 22000,
    bills: [
      { no: "CAF-2026-1220", date: "4 Dec", amount: 6200, daysOld: 5, dueInDays: 2 },
      { no: "CAF-2026-1224", date: "5 Dec", amount: 5400, daysOld: 4, dueInDays: 3 },
      { no: "CAF-2026-1229", date: "6 Dec", amount: 4900, daysOld: 3, dueInDays: 4 },
      { no: "CAF-2026-1233", date: "7 Dec", amount: 4900, daysOld: 2, dueInDays: 5 },
    ],
  },
  {
    id: "kr-bakery", initials: "KR", bg: "#F2EAFD", name: "K.R Bakery", kind: "Retail", area: "Nadakkavu, Calicut", phone: "+919847012004",
    creditLimit: 10000, lastPaid: "₹2,000 on 15 Nov by UPI",
    bills: [{ no: "CAF-2026-1201", date: "27 Nov", amount: 3120, daysOld: 12 }],
  },
];

export const dueOf = (c: Customer) => c.bills.reduce((s, b) => s + b.amount, 0);
export const isOverdue = (b: Bill) => b.dueInDays === undefined;

export const PROFILE = { name: "Ameen M.", initials: "AM", role: "Manager", business: "CAFCO Bakery", bills: "1,248", collected: "₹18.2L", since: "2024" };

export const QUICK_ITEMS = [
  { name: "Milk Bread", price: 38 },
  { name: "Bun (pack of 6)", price: 36 },
  { name: "Rusk 200g", price: 40 },
  { name: "Plum Cake", price: 140 },
];

/** Dues of the other 14 customers (not listed in the app), split by age: 0–7, 8–30, 30+ days. */
export const OTHER_DUES = { customers: 14, bills: 32, aging: [14600, 0, 14700] as readonly number[] };

export const ageBucket = (b: Bill) => (b.daysOld <= 7 ? 0 : b.daysOld <= 30 ? 1 : 2);

export const NOTIFICATIONS = [
  { icon: "alert", title: "Milk Bread is running low", sub: "12 packs left, 50 needed for tomorrow", when: "10 min ago", href: "/m/stock" },
  { icon: "coins", title: "Hotel Paragon promised ₹22,000", sub: "Payment expected by Friday", when: "1 h ago", href: "/m/dues/hotel-paragon" },
  { icon: "truck", title: "Route 2 finished its deliveries", sub: "Rahul V. · 14 stops, all delivered", when: "2 h ago", href: "/m" },
] as const;
