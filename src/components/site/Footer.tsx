"use client";

import { StartLink } from "./StartLink";
import { Logo } from "@/components/onboarding/Logo";
import { Magnetic, scrollToId } from "./motion";

const PRODUCT = [
  { label: "Inventory", tab: "inventory" },
  { label: "Sales & billing", tab: "sales" },
  { label: "Purchases", tab: "purchases" },
  { label: "Delivery", tab: "delivery" },
];

export function Footer() {
  const openFeature = (tab: string) => {
    window.dispatchEvent(new CustomEvent("cafco:feature", { detail: tab }));
    scrollToId("features");
  };
  const link = "text-[14px] leading-[17px] text-[#bfae9c] transition-colors hover:text-[#f5b829]";
  return (
    <footer id="footer" className="relative z-10 bg-[#22150e] px-5 pt-12 pb-6 lg:h-[450px] lg:px-24 lg:pb-0">
      <div data-reveal="zoom" className="relative flex flex-col gap-6 overflow-hidden rounded-[28px] bg-[#f5b829] p-8 lg:h-[150px] lg:flex-row lg:items-center lg:justify-between lg:px-11 lg:py-0">
        <div className="relative">
          <p className="text-[26px] leading-[1.2] font-bold tracking-[-1px] text-[#22150e] lg:text-[34px] lg:leading-[41px]">Ready to run your bakery smarter?</p>
          <p className="mt-[7px] text-[16px] leading-[19px] font-medium text-[#5a3a12]">Start your free 14-day trial today. No card needed.</p>
        </div>
        <Magnetic className="relative lg:mr-0">
          <StartLink
            href="/sign-up"
            className="fx-shine flex h-[55px] items-center gap-2 rounded-[34px] bg-[#22150e] px-[30px] text-[16px] font-bold text-[#fff7e8] hover:shadow-[0_12px_26px_rgba(34,21,14,0.35)]"
          >
            Get Started <span className="fx-arrow" aria-hidden>→</span>
          </StartLink>
        </Magnetic>
      </div>

      <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:mt-[52px] lg:grid-cols-[664px_200px_200px_1fr] lg:gap-0">
        <div>
          <button type="button" onClick={() => scrollToId("home")} aria-label="Back to top" className="block">
            <Logo size={0.737} tone="light" />
          </button>
          <p className="mt-3.5 text-[14px] leading-[22px] text-[#bfae9c]">
            Wholesale software for bakeries.
            <br />
            Stock, billing, suppliers and delivery in one place.
          </p>
        </div>
        <FooterCol title="Product">
          {PRODUCT.map((p) => (
            <button key={p.label} type="button" onClick={() => openFeature(p.tab)} className={`${link} text-left`}>
              {p.label}
            </button>
          ))}
        </FooterCol>
        <FooterCol title="Company">
          {[
            ["About", "about"],
            ["Pricing", "pricing"],
            ["Contact", "contact"],
          ].map(([l, id]) => (
            <button key={id} type="button" onClick={() => scrollToId(id)} className={`${link} text-left`}>
              {l}
            </button>
          ))}
        </FooterCol>
        <FooterCol title="Get in touch">
          <a href="tel:+919876543210" className={link}>+91 98765 43210</a>
          <a href="mailto:hello@cafco.in" className={link}>hello@cafco.in</a>
          <a href="https://www.google.com/maps/search/?api=1&query=Kozhikode%2C+Kerala" target="_blank" rel="noreferrer" className={link}>
            Kozhikode, Kerala
          </a>
        </FooterCol>
      </div>
      <div className="mt-10 flex items-center justify-between border-t border-[#3d2c22] pt-[18px] lg:mt-[19px]">
        <p className="text-[13px] leading-4 text-[#8f7d6c]">© 2026 CAFCO. All rights reserved.</p>
        <button type="button" onClick={() => scrollToId("home")} className="group flex items-center gap-1.5 text-[13px] font-semibold text-[#bfae9c] hover:text-[#f5b829]">
          Back to top <span className="inline-block transition-transform duration-300 group-hover:-translate-y-1" aria-hidden>↑</span>
        </button>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[14px] leading-[17px] font-semibold text-[#fff7e8]">{title}</p>
      <div className="mt-[15px] flex flex-col items-start gap-[9px]">{children}</div>
    </div>
  );
}
