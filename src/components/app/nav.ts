import type { IconName } from "./icons";

export const NAV: { href: string; label: string; icon: IconName; blurb?: string }[] = [
  { href: "/dashboard", label: "Overview", icon: "overview" },
  { href: "/inventory", label: "Inventory", icon: "inventory" },
  { href: "/purchases", label: "Purchases", icon: "purchases", blurb: "Raise purchase orders to suppliers straight from your reorder list." },
  { href: "/sales", label: "Sales & bills", icon: "sales", blurb: "Create GST bills, take cash, UPI or credit, and print or share invoices." },
  { href: "/customers", label: "Customers", icon: "customers", blurb: "Shops, cafés and hotels you supply, with their rates and credit limits." },
  { href: "/collections", label: "Collections", icon: "collections", blurb: "Track dues, record payments and send WhatsApp reminders." },
  { href: "/deliveries", label: "Deliveries", icon: "deliveries", blurb: "Plan routes, assign drivers and see proof of delivery." },
  { href: "/staff", label: "Staff", icon: "staff", blurb: "Invite your team and control what each role can see." },
  { href: "/reports", label: "Reports", icon: "reports", blurb: "Sales, margins, top customers and stock movement." },
];
