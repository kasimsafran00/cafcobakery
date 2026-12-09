"use client";

import { StartLink } from "./StartLink";
import { useState } from "react";
import { cn } from "@/components/ui/cn";
import { CountUp } from "@/components/ui/CountUp";
import { Clay, scrollToId } from "./motion";

type Plan = {
  name: string;
  blurb: string;
  monthly: number | null;
  features: string[];
  cta: string;
  href?: string;
  dark?: boolean;
};

// Placeholder prices from the design; kasim hasn't confirmed them yet.
const PLANS: Plan[] = [
  {
    name: "Starter",
    blurb: "For a single bakery getting off paper.",
    monthly: 999,
    features: ["1 outlet, 2 staff logins", "Inventory & low-stock alerts", "Sales bills & customer dues", "Daily sales report"],
    cta: "Start free trial",
    href: "/sign-up",
  },
  {
    name: "Growth",
    blurb: "For wholesalers supplying many shops.",
    monthly: 2499,
    features: ["Up to 3 outlets, 10 staff", "Everything in Starter", "Purchases & supplier tracking", "Delivery routes + driver app", "Collections & due reminders"],
    cta: "Get Started",
    href: "/sign-up",
    dark: true,
  },
  {
    name: "Enterprise",
    blurb: "For large bakery groups and fleets.",
    monthly: null,
    features: ["Unlimited outlets & staff", "Everything in Growth", "Multi-branch reports", "Priority onboarding & support"],
    cta: "Talk to us",
  },
];

export function Pricing() {
  const [yearly, setYearly] = useState(false);
  return (
    <section id="pricing" className="relative overflow-x-clip px-5 py-24 lg:h-[990px] lg:px-0 lg:pt-[78px] lg:pb-0">
      <span aria-hidden className="absolute top-[420px] left-[700px] h-[700px] w-[1100px] rounded-full bg-[#ffd9a0]/55 blur-[200px]" />
      <span aria-hidden className="absolute -top-[150px] -left-[100px] h-[600px] w-[900px] rounded-full bg-[#fffdf8]/90 blur-[180px]" />
      <Clay name="wheat" w={104} h={180} rot={-12} depth={0.2} className="absolute top-[480px] left-[60px] hidden lg:block" />
      <Clay name="donut" w={125} h={113} rot={10} depth={0.3} delay={1.5} className="absolute top-[210px] left-[1290px] hidden lg:block" />
      <Clay name="bun" w={110} h={93} rot={-8} depth={0.22} delay={3} className="absolute top-[210px] left-[70px] hidden lg:block" />

      <div className="relative flex flex-col items-center text-center">
        <span data-reveal className="flex h-[35px] items-center gap-2 rounded-[20px] border border-[#ead9be] bg-white/80 pr-4 pl-3 text-[14px] font-semibold text-[#7a4b1e]">
          <span className="size-2 rounded-full bg-[#f5b829]" /> Pricing
        </span>
        <h2 data-reveal style={{ "--d": "0.08s" } as React.CSSProperties} className="mt-4 text-[36px] leading-[1.2] font-bold tracking-[-0.034em] text-[#22150e] lg:text-[52px] lg:leading-[63px] lg:tracking-[-1.8px]">
          Simple plans for <span className="text-[#e09a0b]">every bakery</span>.
        </h2>
        <p data-reveal style={{ "--d": "0.12s" } as React.CSSProperties} className="mt-4 text-[16px] leading-[22px] text-[#6b5545] lg:text-[18px]">
          Start free for 14 days. No card needed. Change or cancel anytime.
        </p>
        <div data-reveal style={{ "--d": "0.16s" } as React.CSSProperties} role="radiogroup" aria-label="Billing" className="relative mt-4 flex h-[43px] gap-1 rounded-[24px] border border-[#eadbc4] bg-white/90 p-1">
          <span
            aria-hidden
            className="absolute top-1 h-[33px] rounded-[20px] bg-[#22150e] transition-[left,width] duration-500 ease-[cubic-bezier(0.3,0.7,0.3,1)]"
            style={yearly ? { left: 105, width: 177 } : { left: 4, width: 97 }}
          />
          {[false, true].map((y) => (
            <button
              key={String(y)}
              type="button"
              role="radio"
              aria-checked={yearly === y}
              onClick={() => setYearly(y)}
              className={cn(
                "relative z-10 flex items-center gap-2 rounded-[20px] text-[14px] font-semibold transition-colors duration-300",
                y ? "pr-4 pl-5" : "w-[97px] justify-center",
                yearly === y ? "text-[#fff7e8]" : "text-[#6b5545] hover:text-[#22150e]",
              )}
            >
              {y ? "Yearly" : "Monthly"}
              {y && <span className="rounded-[10px] bg-[#fff0c7] px-2 py-0.5 text-[11px] font-bold text-[#9a6400]">2 months free</span>}
            </button>
          ))}
        </div>
      </div>

      <div className="relative mx-auto mt-16 grid max-w-[1172px] items-start gap-7 lg:mt-[83px] lg:grid-cols-3">
        {PLANS.map((p, i) => (
          <PlanCard key={p.name} p={p} yearly={yearly} i={i} />
        ))}
      </div>
      <p data-reveal className="relative mt-10 text-center text-[13px] leading-4 font-medium text-[#8a7360] lg:mt-[24px]">
        Prices in ₹, excluding GST. All plans include free setup help and data export.
      </p>
    </section>
  );
}

function PlanCard({ p, yearly, i }: { p: Plan; yearly: boolean; i: number }) {
  const price = p.monthly === null ? null : yearly ? Math.round((p.monthly * 10) / 12) : p.monthly;
  const art = p.name === "Starter" ? "croissant" : p.name === "Growth" ? "cake" : "van";
  const clay =
    art === "croissant" ? { w: 127, h: 82, x: 230, rot: 6 } : art === "cake" ? { w: 72, h: 86, x: 279, rot: 0 } : { w: 124, h: 98, x: 235, rot: 6 };
  const btnCls = cn(
    "flex h-[52px] w-full items-center justify-center gap-2 rounded-[34px] text-[16px] font-bold",
    p.dark
      ? "fx-shine bg-[#fac02e] text-[#22150e] hover:shadow-[0_10px_24px_rgba(250,192,46,0.35)]"
      : "border border-[#e6d3b6] bg-white/85 text-[#22150e] hover:border-[#22150e] hover:bg-white",
  );
  return (
    <div data-reveal style={{ "--d": `${0.1 + i * 0.12}s` } as React.CSSProperties} className={cn(p.dark ? "lg:-mt-5" : "lg:mt-0")}>
      <div
        className={cn(
          "group relative rounded-[24px] border p-7 transition-[translate,box-shadow] duration-500 ease-[cubic-bezier(0.3,0.7,0.3,1)] hover:-translate-y-2.5",
          p.dark
            ? "fx-glow border-[#22150e] bg-[#22150e] shadow-[0_14px_36px_rgba(115,64,20,0.28)] lg:h-[560px]"
            : "border-[#eadbc4] bg-white/92 shadow-[0_14px_36px_rgba(115,64,20,0.10)] hover:shadow-[0_26px_50px_rgba(115,64,20,0.18)] lg:h-[520px]",
        )}
      >
        <span className="absolute -top-[30px] right-4 lg:right-auto lg:left-(--cx) transition-transform duration-500 group-hover:-translate-y-2 group-hover:rotate-6" style={{ "--cx": `${clay.x}px` } as React.CSSProperties}>
          <Clay name={art} w={clay.w} h={clay.h} rot={clay.rot} depth={0} float={5} delay={i} />
        </span>
        {p.dark && <span className="mb-[11px] inline-block rounded-[14px] bg-[#f5b829] px-3 py-[5px] text-[12px] leading-[15px] font-bold text-[#22150e]">Most popular</span>}
        <h3 className={cn("mt-1.5 text-[22px] leading-[27px] font-bold tracking-[-0.4px]", p.dark ? "text-[#fff7e8]" : "text-[#22150e]")}>{p.name}</h3>
        <p className={cn("mt-[5px] text-[14px] leading-5", p.dark ? "text-[#d9c7b2]" : "text-[#6b5545]")}>{p.blurb}</p>
        <div className="mt-[34px] flex h-[53px] items-baseline gap-1.5">
          <p className={cn("text-[44px] leading-[53px] font-bold tracking-[-1.5px] tabular-nums", p.dark ? "text-[#f5b829]" : "text-[#22150e]")}>
            {price === null ? "Custom" : <CountUp key={String(yearly)} text={`₹${price.toLocaleString("en-IN")}`} duration={600} />}
          </p>
          {price !== null && (
            <p className={cn("text-[15px] font-medium", p.dark ? "text-[#d9c7b2]" : "text-[#6b5545]")}>
              / month{yearly && <span className="fx-pop ml-1 inline-block text-[12px]">billed yearly</span>}
            </p>
          )}
        </div>
        <div className="mt-[17px]">
          {p.href ? (
            <StartLink href={p.href} className={btnCls}>
              {p.cta} {p.dark && <span className="fx-arrow" aria-hidden>→</span>}
            </StartLink>
          ) : (
            <button type="button" onClick={() => scrollToId("contact")} className={btnCls}>
              {p.cta}
            </button>
          )}
        </div>
        <hr className={cn("mt-5 border-0 border-t", p.dark ? "border-[#4a3a30]" : "border-[#eadbc4]")} />
        <ul className="mt-5 flex flex-col gap-[18px]">
          {p.features.map((f) => (
            <li key={f} className={cn("flex items-center gap-2.5 text-[15px] leading-5 font-medium", p.dark ? "text-[#fff7e8]" : "text-[#22150e]")}>
              <span className={cn("grid size-5 shrink-0 place-items-center rounded-[10px] text-[11px] font-bold", p.dark ? "bg-[#f5b829] text-[#22150e]" : "bg-[#fff0c7] text-[#9a6400]")}>✓</span>
              {f}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
