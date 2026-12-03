export const ROLES = ["Manager", "Billing staff", "Stock staff", "Delivery staff"] as const;
export type Role = (typeof ROLES)[number];

export const BUSINESS_TYPES = [
  "Wholesale bakery",
  "Wholesale & retail bakery",
  "Bakery distributor",
  "Other",
] as const;

export const TEAM_SIZES = ["1–5", "6–15", "16–50", "50+"] as const;

export type Account = {
  name: string;
  contact: string;
  passwordHash: string;
  createdAt: string;
};

export type Business = {
  name: string;
  type: string;
  teamSize: string;
  address: string;
  city: string;
  pin: string;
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
  status: "draft" | "saved" | "invited";
};

export type OnboardingState = {
  account: Account | null;
  business: Business | null;
  products: { items: Product[]; fileName: string | null; skipped: boolean } | null;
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
