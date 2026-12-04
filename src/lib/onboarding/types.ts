export const ROLES = ["Manager", "Sales", "Billing", "Stock", "Driver"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_ACCESS: Record<Role, string> = {
  Manager: "Dashboard: everything except billing settings",
  Sales: "Dashboard: orders and customers",
  Billing: "Dashboard: bills, payments and dues",
  Stock: "Dashboard: inventory and purchases",
  Driver: "Delivery app: routes and proof of delivery",
};

export const BAKERY_KINDS = ["Wholesale", "Retail + wholesale", "Central kitchen", "Distributor"] as const;
export type BakeryKind = (typeof BAKERY_KINDS)[number];

export type Account = {
  name: string;
  contact: string;
  passwordHash: string;
  createdAt: string;
  verified: boolean;
};

export type Business = {
  name: string;
  kind: BakeryKind;
  city: string;
  pin: string;
  gstin: string;
};

export type Product = {
  name: string;
  category: string;
  unit: string;
  wholesaleRate: number; // in paise
  purchaseRate: number | null; // in paise
  batchNo: string;
  quantity: number;
  expiryDate: string | null; // ISO yyyy-mm-dd
};

export type Employee = {
  id: string;
  name: string;
  contact: string;
  role: Role;
};

export type ProductsSource = "file" | "manual" | "sample";

export type OnboardingState = {
  account: Account | null;
  business: Business | null;
  products: { items: Product[]; source: ProductsSource | null; fileName: string | null; skipped: boolean } | null;
  team: Employee[];
  teamDone: "invited" | "saved" | "skipped" | null;
  completedAt: string | null;
};

export const EMPTY_STATE: OnboardingState = {
  account: null,
  business: null,
  products: null,
  team: [],
  teamDone: null,
  completedAt: null,
};
