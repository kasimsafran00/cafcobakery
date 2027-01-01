import type { Metadata } from "next";
import { Figtree, Inter, Jaro, Nunito } from "next/font/google";
import { OnboardingProvider } from "@/lib/onboarding/store";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin", "latin-ext"] });
const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"], weight: ["500", "600", "700"] });
const jaro = Jaro({ variable: "--font-jaro", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: "CAFCO — Bakery wholesale management",
  description: "Manage stock, billing, customers and deliveries for your wholesale bakery.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN">
      <body className={`${inter.variable} ${figtree.variable} ${jaro.variable} ${nunito.variable} antialiased`}>
        <OnboardingProvider>{children}</OnboardingProvider>
      </body>
    </html>
  );
}
