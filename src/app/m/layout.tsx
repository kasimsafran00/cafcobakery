import type { Metadata, Viewport } from "next";
import { MobileShell } from "@/components/mobile/Shell";

export const metadata: Metadata = {
  title: "CAFCO Owner",
  description: "Your bakery at a glance: sales, stock and dues on your phone.",
  appleWebApp: { capable: true, title: "CAFCO", statusBarStyle: "default" },
  icons: { apple: "/cafco-mark.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F5F3EF",
};

export default function MobileLayout({ children }: { children: React.ReactNode }) {
  return <MobileShell>{children}</MobileShell>;
}
