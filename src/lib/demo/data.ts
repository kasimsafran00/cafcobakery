/** Sample data for the owner dashboard and inventory (Kozhikode wholesale bakery). Replace with API calls. */

export type Period = "today" | "week" | "month";

export const HERO: Record<
  Period,
  { badge: string; label: string; sales: number; growth: string; vs: string; targetLabel: string; target: number }
> = {
  today: { badge: "TODAY  /  WHOLESALE", label: "Today's sales", sales: 284650, growth: "+18.6%", vs: "vs yesterday", targetLabel: "Daily target", target: 400000 },
  week: { badge: "THIS WEEK  /  WHOLESALE", label: "This week's sales", sales: 1684300, growth: "+9.4%", vs: "vs last week", targetLabel: "Weekly target", target: 2400000 },
  month: { badge: "THIS MONTH  /  WHOLESALE", label: "This month's sales", sales: 284650, growth: "+12.1%", vs: "vs last month", targetLabel: "Monthly target", target: 9000000 },
};
// Month to date: 1 December, so month = today.
HERO.month.sales = HERO.today.sales;

export const KPIS = [
  { title: "Items Sold", value: "1250", sub: "vs last month", change: "+8.2%", changeColor: "#6ad2a0", icon: "/dashboard/items-sold.svg", w: 21.322, h: 31.512, href: "/sales" },
  { title: "Purchase Spend", value: "₹2.04L", sub: "vs last month", change: "+6.2%", changeColor: "#6ad2a0", icon: "/dashboard/purchase.svg", w: 21.322, h: 30.893, href: "/purchases" },
  { title: "Active Customers", value: "43", sub: "This month", change: "+10%", changeColor: "#43be83", icon: "/dashboard/customers.svg", w: 21.425, h: 24.721, href: "/customers" },
  { title: "Gross Profit", value: "₹68,420", sub: "This week", change: "+12.4%", changeColor: "#43be83", icon: "/dashboard/profit.svg", w: 24, h: 24, href: "/reports" },
];

export const DRIVERS = [
  { initials: "RK", name: "Rashid K.", route: "Route A · Feroke", done: 5, total: 6 },
  { initials: "SP", name: "Sajan P.", route: "Route B · Mavoor Road", done: 4, total: 6 },
];

export const BILLS = [
  { customer: "Nila Bakery", no: "B-2084", time: "6:52 AM", amount: 18450, status: "Paid" as const },
  { customer: "Sunrise Stores", no: "B-2083", time: "6:40 AM", amount: 12600, status: "Credit" as const },
  { customer: "City Mart", no: "B-2082", time: "6:21 AM", amount: 9840, status: "Paid" as const },
  { customer: "Fresh Basket", no: "B-2081", time: "6:05 AM", amount: 7200, status: "Paid" as const },
];

export type Category = "Raw materials" | "Dairy" | "Packaging" | "Finished goods";
export const CATEGORIES: Category[] = ["Raw materials", "Dairy", "Packaging", "Finished goods"];

export type StockItem = {
  code: string;
  name: string;
  sku: string;
  pack: string;
  category: Category;
  qty: number;
  unit: string;
  reorderAt: number;
  unitCost: number;
  supplier: string;
};

export const INVENTORY: StockItem[] = [
  { code: "SG", name: "Caster sugar", sku: "SG-011", pack: "50 kg bags", category: "Raw materials", qty: 0, unit: "bags", reorderAt: 6, unitCost: 1900, supplier: "Kerala Sugars" },
  { code: "CP", name: "Cocoa powder", sku: "CO-004", pack: "1 kg packs", category: "Raw materials", qty: 0, unit: "packs", reorderAt: 10, unitCost: 640, supplier: "Bake Supplies Co." },
  { code: "AF", name: "All-purpose flour", sku: "FL-024", pack: "25 kg bags", category: "Raw materials", qty: 4, unit: "bags", reorderAt: 10, unitCost: 1150, supplier: "Malabar Mills" },
  { code: "DY", name: "Instant dry yeast", sku: "IN-006", pack: "500 g packs", category: "Raw materials", qty: 3, unit: "packs", reorderAt: 8, unitCost: 240, supplier: "Bake Supplies Co." },
  { code: "BB", name: "Butter blocks", sku: "DA-018", pack: "5 kg blocks", category: "Dairy", qty: 8, unit: "blocks", reorderAt: 12, unitCost: 2250, supplier: "Milma Dairy" },
  { code: "CB", name: 'Cake boxes 8"', sku: "PK-031", pack: "single", category: "Packaging", qty: 140, unit: "pcs", reorderAt: 200, unitCost: 18, supplier: "PackRight" },
  { code: "FC", name: "Fresh cream", sku: "DA-022", pack: "1 L packs", category: "Dairy", qty: 22, unit: "packs", reorderAt: 15, unitCost: 210, supplier: "Milma Dairy" },
  { code: "WF", name: "Whole wheat flour", sku: "FL-027", pack: "25 kg bags", category: "Raw materials", qty: 26, unit: "bags", reorderAt: 10, unitCost: 1320, supplier: "Malabar Mills" },
  { code: "MF", name: "Maida", sku: "FL-020", pack: "50 kg bags", category: "Raw materials", qty: 18, unit: "bags", reorderAt: 8, unitCost: 2050, supplier: "Malabar Mills" },
  { code: "VO", name: "Vegetable oil", sku: "OL-002", pack: "15 L tins", category: "Raw materials", qty: 14, unit: "tins", reorderAt: 6, unitCost: 1980, supplier: "Kerala Oils" },
  { code: "MP", name: "Milk powder", sku: "DA-009", pack: "25 kg bags", category: "Dairy", qty: 7, unit: "bags", reorderAt: 4, unitCost: 7400, supplier: "Milma Dairy" },
  { code: "EG", name: "Eggs", sku: "EG-001", pack: "tray of 30", category: "Raw materials", qty: 48, unit: "trays", reorderAt: 30, unitCost: 165, supplier: "Calicut Poultry" },
  { code: "SA", name: "Salt", sku: "SL-003", pack: "1 kg packs", category: "Raw materials", qty: 60, unit: "packs", reorderAt: 20, unitCost: 22, supplier: "Bake Supplies Co." },
  { code: "BP", name: "Bread bags 400g", sku: "PK-012", pack: "pack of 1000", category: "Packaging", qty: 9, unit: "packs", reorderAt: 5, unitCost: 640, supplier: "PackRight" },
  { code: "RB", name: "Rusk boxes", sku: "PK-018", pack: "single", category: "Packaging", qty: 820, unit: "pcs", reorderAt: 400, unitCost: 9, supplier: "PackRight" },
  { code: "LB", name: "Labels (roll)", sku: "PK-040", pack: "roll of 2000", category: "Packaging", qty: 11, unit: "rolls", reorderAt: 4, unitCost: 380, supplier: "PackRight" },
  { code: "MB", name: "Milk Bread 400g", sku: "FG-101", pack: "packet", category: "Finished goods", qty: 320, unit: "pcs", reorderAt: 150, unitCost: 33, supplier: "In-house" },
  { code: "SB", name: "Sweet Bun", sku: "FG-114", pack: "piece", category: "Finished goods", qty: 540, unit: "pcs", reorderAt: 300, unitCost: 7, supplier: "In-house" },
  { code: "PC", name: "Plum Cake 250g", sku: "FG-130", pack: "piece", category: "Finished goods", qty: 85, unit: "pcs", reorderAt: 40, unitCost: 78, supplier: "In-house" },
  { code: "BR", name: "Butter Rusk 300g", sku: "FG-141", pack: "packet", category: "Finished goods", qty: 210, unit: "pcs", reorderAt: 120, unitCost: 56, supplier: "In-house" },
  { code: "CR", name: "Cream Bun", sku: "FG-116", pack: "piece", category: "Finished goods", qty: 95, unit: "pcs", reorderAt: 150, unitCost: 11, supplier: "In-house" },
  { code: "BF", name: "Black Forest 1kg", sku: "FG-160", pack: "piece", category: "Finished goods", qty: 14, unit: "pcs", reorderAt: 8, unitCost: 250, supplier: "In-house" },
];

export type StockStatus = "Out of stock" | "Critical" | "Low" | "In stock";

export function stockStatus(i: StockItem): StockStatus {
  if (i.qty === 0) return "Out of stock";
  if (i.qty <= i.reorderAt * 0.5) return "Critical";
  if (i.qty < i.reorderAt) return "Low";
  return "In stock";
}

export const INCOMING = { orders: 4, value: 86400, when: "Thu" };

export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

/* ───────── Final dashboard (Figma 1048:4946) ───────── */

/** Daily sales for the trend chart, oldest first. "Last 7 Days" ends today. */
export const SALES_TREND = {
  last7: [198400, 236500, 221800, 212400, 268900, 261650, 284650],
  prev7: [176200, 204800, 231500, 189300, 247600, 228900, 262400],
};

export const TOP_PRODUCTS = [
  { emoji: "🍞", name: "Milk Bread", qty: "420 pcs", change: "+18.5%" },
  { emoji: "🥯", name: "Bun", qty: "310 pcs", change: "+12.1%" },
  { emoji: "🍰", name: "Cake (Assorted)", qty: "180 pcs", change: "+9.3%" },
];

export const DUES_SUMMARY = { outstanding: 86420, overdue: 32600 };
export const DUES = [
  { bill: "#BIL-1038", customer: "Sunrise", note: "12 days overdue", status: "OVERDUE" as const, amount: 18600 },
  { bill: "#BIL-1037", customer: "Green Mart", note: "8 days overdue", status: "OVERDUE" as const, amount: 14000 },
  { bill: "#BIL-1036", customer: "City Bakers", note: "Due today", status: "DUE" as const, amount: 9250 },
];

export const LOW_STOCK_ALERTS = [
  { name: "Breads", onHand: "4 bags / 10", action: "Order 6 bags" },
  { name: "Buns", onHand: "6 bags / 12", action: "Order 6 bags" },
  { name: "Cakes", onHand: "3 packs / 8", action: "Order 5 packs" },
];
