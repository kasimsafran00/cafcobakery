import type { Metadata } from "next";
import { Inter, Jaro } from "next/font/google";
import { OnboardingProvider } from "@/lib/onboarding/store";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const jaro = Jaro({ variable: "--font-jaro", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: "CAFCO — Bakery wholesale management",
  description: "Manage stock, billing, customers and deliveries for your wholesale bakery.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${jaro.variable} antialiased`}>
        <OnboardingProvider>{children}</OnboardingProvider>
      </body>
    </html>
  );
}
