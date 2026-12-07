"use client";

import { useState } from "react";
import { cn } from "@/components/ui/cn";
import { Clay, scrollToId } from "./motion";

const QA = [
  { q: "Do I need to install anything?", a: "No. CAFCO works in the browser on any laptop, and your drivers use the phone app." },
  { q: "Can I import my products from Excel?", a: "Yes. Upload your Excel or CSV sheet and CAFCO matches the columns for you. You can check everything before it is saved." },
  { q: "Does it work for both retail and wholesale?", a: "Yes. Set a wholesale and a retail price for each product, and CAFCO uses the right one for every shop and bill." },
  { q: "Can my drivers collect payments?", a: "Yes. Drivers mark cash or UPI at each drop, and the payment shows up in Collections straight away." },
  { q: "Is my data safe and can I export it?", a: "Your data stays in your own workspace, and you can export bills, stock and dues to Excel whenever you like." },
];

export function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="relative grid gap-12 px-5 py-24 lg:min-h-[720px] lg:grid-cols-[524px_724px] lg:gap-0 lg:px-24 lg:pt-[110px] lg:pb-[80px]">
      <div className="relative">
        <span data-reveal="left" className="inline-block rounded-[20px] bg-[#fff0c7] px-4 py-2 text-[14px] leading-[17px] font-semibold text-[#7a4b1e]">FAQ</span>
        <h2 data-reveal="left" style={{ "--d": "0.08s" } as React.CSSProperties} className="mt-[15px] text-[40px] leading-[1.2] font-bold tracking-[-0.034em] text-[#22150e] lg:text-[56px] lg:leading-[68px] lg:tracking-[-1.9px]">
          Questions,
          <br />
          answered.
        </h2>
        <p data-reveal="left" style={{ "--d": "0.14s" } as React.CSSProperties} className="mt-[22px] text-[18px] leading-[28px] text-[#6b5545]">
          Still unsure? Our team will walk
          <br />
          you through it on a free call.
        </p>
        <button
          data-reveal="left"
          style={{ "--d": "0.2s" } as React.CSSProperties}
          type="button"
          onClick={() => scrollToId("contact")}
          className="fx-shine mt-7 flex h-[51px] items-center gap-2 rounded-[34px] bg-[#22150e] px-7 text-[16px] font-bold text-[#fff7e8] hover:bg-[#3a2619] hover:shadow-[0_10px_22px_rgba(34,21,14,0.3)]"
        >
          Talk to us <span className="fx-arrow" aria-hidden>→</span>
        </button>
        <Clay name="croissant" w={182} h={122} rot={-8} depth={0.15} className="absolute top-[390px] left-6 hidden lg:block" />
      </div>
      <ul className="flex flex-col gap-3.5">
        {QA.map((item, i) => {
          const on = open === i;
          return (
            <li
              key={item.q}
              data-reveal="right"
              style={{ "--d": `${i * 0.07}s` } as React.CSSProperties}
              className={cn(
                "rounded-[22px] border transition-[background-color,border-color,box-shadow] duration-300",
                on ? "border-2 border-[#f5b829] bg-white shadow-[0_14px_30px_rgba(115,64,20,0.10)]" : "border-[#eadbc4] bg-white/75 hover:border-[#e2c690] hover:bg-white",
              )}
            >
              <button
                type="button"
                aria-expanded={on}
                aria-controls={`faq-${i}`}
                onClick={() => setOpen(on ? -1 : i)}
                className={cn("flex w-full items-center gap-4 px-7 text-left", on ? "pt-[21px] pb-2.5" : "py-[21px]")}
              >
                <span className="flex-1 text-[17px] leading-[23px] font-bold text-[#22150e] lg:text-[19px]">{item.q}</span>
                <span
                  aria-hidden
                  className={cn(
                    "grid size-9 shrink-0 place-items-center rounded-[18px] text-[20px] font-bold text-[#22150e] transition-[background-color,rotate] duration-300",
                    on ? "rotate-180 bg-[#f5b829]" : "bg-[#fbf3e6]",
                  )}
                >
                  {on ? "–" : "+"}
                </span>
              </button>
              <div id={`faq-${i}`} role="region" className={cn("grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.3,0.7,0.3,1)]", on ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                <div className="overflow-hidden">
                  <p className={cn("max-w-[600px] px-7 pb-[26px] text-[16px] leading-[25px] text-[#6b5545] transition-opacity duration-500", on ? "opacity-100" : "opacity-0")}>{item.a}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
