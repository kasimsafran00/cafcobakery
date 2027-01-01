import type { IconName } from "./icons";

export const NAV: { href: string; label: string; icon: IconName; blurb?: string }[] = [
  { href: "/dashboard", label: "Overview", icon: "overview" },
  { href: "/inventory", label: "Inventory", icon: "inventory" },
  { href: "/purchases", label: "Purchases", icon: "purchases", blurb: "Order stock from your suppliers." },
  { href: "/sales", label: "Sales & bills", icon: "sales", blurb: "Make bills for shops and see who has paid." },
  { href: "/customers", label: "Customers", icon: "customers", blurb: "The shops, cafes and hotels that buy from you." },
  { href: "/collections", label: "Collections", icon: "collections", blurb: "See who needs to pay and save payments." },
  { href: "/deliveries", label: "Deliveries", icon: "deliveries", blurb: "Follow today's stops and plan tomorrow." },
  { href: "/staff", label: "Staff", icon: "staff", blurb: "Your team, shifts and leave." },
  { href: "/reports", label: "Reports", icon: "reports", blurb: "Sales, costs and profit month by month." },
];
