"use client";

import { Clay, Tilt, type ClayName } from "./motion";

const STEPS: { n: number; title: string; body: string; art: ClayName; w: number; h: number; x: number; rot?: number }[] = [
  { n: 1, title: "Add your products", body: "Breads, cakes, prices and shops. Import from Excel or type them in once.", art: "oven", w: 150, h: 134, x: 222 },
  { n: 2, title: "Take orders and bill", body: "Orders become bills and packing lists. Dues update by themselves.", art: "crate", w: 120, h: 112, x: 252 },
  { n: 3, title: "Deliver and collect", body: "Drivers get their route on the phone and mark every drop and payment.", art: "van", w: 156, h: 120, x: 222, rot: -3 },
];

/** "How it works": three steps from oven to invoice (the About link lands here). */
export function Steps() {
  return (
    <section id="about" className="relative px-5 py-24 lg:h-[760px] lg:px-0 lg:pt-[100px] lg:pb-0">
      <div className="flex flex-col items-center text-center">
        <span data-reveal className="rounded-[20px] bg-[#fff0c7] px-4 py-2 text-[14px] leading-[17px] font-semibold text-[#7a4b1e]">How it works</span>
        <h2 data-reveal style={{ "--d": "0.08s" } as React.CSSProperties} className="mt-[15px] text-[36px] leading-[1.15] font-bold tracking-[-0.034em] text-[#22150e] lg:text-[56px] lg:leading-[68px] lg:tracking-[-1.9px]">
          From oven to invoice
          <br />
          in <span className="text-[#e09a0b]">three steps.</span>
        </h2>
      </div>
      <ol className="mx-auto mt-12 grid max-w-[1248px] gap-6 lg:mt-14 lg:grid-cols-3">
        {STEPS.map((s, i) => (
          <li key={s.n} data-reveal style={{ "--d": `${0.1 + i * 0.12}s` } as React.CSSProperties}>
            <Tilt className="h-full">
              <div className="group relative h-[300px] rounded-[32px] border border-[#eadbc4] bg-white/90 p-8 shadow-[0_14px_36px_rgba(115,64,20,0.08)] transition-shadow duration-300 hover:shadow-[0_26px_50px_rgba(115,64,20,0.16)] lg:h-[340px]">
                <span className="grid size-[52px] place-items-center rounded-[26px] bg-[#f5b829] text-[22px] font-bold text-[#22150e] transition-transform duration-500 group-hover:rotate-[360deg]">
                  {s.n}
                </span>
                <span className="absolute top-6 right-6 lg:right-auto lg:left-(--cx) transition-transform duration-500 ease-[cubic-bezier(0.3,0.7,0.3,1)] group-hover:-translate-y-2 group-hover:scale-110 group-hover:rotate-3" style={{ "--cx": `${s.x}px` } as React.CSSProperties}>
                  <Clay name={s.art} w={s.w} h={s.h} rot={s.rot ?? 0} depth={0} float={6} delay={i * 1.3} />
                </span>
                <h3 className="mt-[96px] text-[24px] leading-[29px] font-bold tracking-[-0.6px] text-[#22150e]">{s.title}</h3>
                <p className="mt-[9px] max-w-[336px] text-[16px] leading-[25px] text-[#6b5545]">{s.body}</p>
              </div>
            </Tilt>
          </li>
        ))}
      </ol>
    </section>
  );
}
