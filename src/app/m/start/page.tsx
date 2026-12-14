"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/onboarding/Logo";
import { Icon, IconSq } from "@/components/mobile/ui";
import { cn } from "@/components/ui/cn";

const SLIDES = [
  { title: "Bill a shop in 10 seconds", text: "Tap the items, pick the shop, done. The bill goes to them on WhatsApp." },
  { title: "Know what to bake tomorrow", text: "Live stock for every bread, bun and cake, with alerts before you run out." },
  { title: "Collect every rupee on time", text: "See who owes what, and send a polite reminder with one tap." },
];

/** First-time intro after the splash: 3 swipeable slides, then account setup. */
export default function Intro() {
  const router = useRouter();
  const track = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  useEffect(() => {
    router.prefetch("/m/start/account");
    const t = setTimeout(() => delete document.documentElement.dataset.fromSplash, 800);
    return () => clearTimeout(t);
  }, [router]);
  const goTo = (n: number) => track.current?.scrollTo({ left: n * track.current.clientWidth, behavior: "smooth" });
  const last = i === SLIDES.length - 1;

  return (
    <main className="relative flex min-h-dvh flex-col md:min-h-[912px]">
      <div aria-hidden className="absolute inset-x-0 top-0 h-[min(62dvh,540px)] overflow-hidden rounded-b-[40px] bg-[linear-gradient(180deg,#FFD45C,#FFE9A6)]">
        <span className="absolute -top-20 -right-8 size-[300px] rounded-full bg-white/25" />
        <span className="absolute top-[200px] -left-16 size-[180px] rounded-full bg-white/20" />
      </div>
      <div className="relative flex items-start justify-between px-5 pt-[max(70px,calc(env(safe-area-inset-top)+40px))]">
        <span className="m-splash-badge grid size-24 place-items-center rounded-[30px] bg-white shadow-[0_12px_28px_rgba(153,97,0,0.2)]"><Logo size={0.62} /></span>
        <Link href="/m/login" className="m-press mt-2 rounded-full bg-white/70 px-4 py-2.5 text-[13px] font-bold text-[#171A1F]">Log in</Link>
      </div>

      <div ref={track} onScroll={(e) => setI(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="no-scrollbar relative flex flex-1 snap-x snap-mandatory overflow-x-auto">
        {SLIDES.map((s, n) => (
          <section key={s.title} aria-label={`${n + 1} of 3`} className="flex w-full shrink-0 snap-center flex-col px-5">
            <div className="flex h-[min(calc(62dvh-166px),374px)] items-center justify-center">
              <div className={cn("w-full max-w-[330px] transition-[opacity,transform] duration-500", i === n ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0")}>
                {n === 0 ? <BillArt /> : n === 1 ? <StockArt /> : <DuesArt />}
              </div>
            </div>
            <h1 className="mt-8 text-[30px] leading-[1.12] font-bold tracking-[-0.02em] text-[#171A1F]">{s.title}</h1>
            <p className="mt-2.5 text-[15px] leading-[1.45] font-semibold text-[#4A4E57]">{s.text}</p>
          </section>
        ))}
      </div>

      <div className="relative flex items-center gap-4 px-5 pt-6 pb-[max(28px,env(safe-area-inset-bottom))]">
        <div className="flex flex-1 gap-1.5" role="tablist" aria-label="Slides">
          {SLIDES.map((s, n) => (
            <button key={s.title} type="button" role="tab" aria-selected={i === n} aria-label={`Slide ${n + 1}`} onClick={() => goTo(n)}
              className={cn("h-2 rounded-full transition-[width,background-color] duration-300", i === n ? "w-7 bg-[#22252A]" : "w-2 bg-[#D9D3C6]")} />
          ))}
        </div>
        <button type="button" onClick={() => (last ? router.push("/m/start/account") : goTo(i + 1))}
          className={cn("m-press flex items-center justify-center gap-2 rounded-full bg-[#FAC02E] py-4 text-[15px] font-semibold text-[#171A1F] shadow-[0_6px_18px_rgba(222,160,20,0.3)] transition-[width,padding] duration-300",
            last ? "w-[230px]" : "w-[140px]")}>
          {last ? "Set up my bakery" : "Next"}<Icon name="next" size={17} stroke={2.4} />
        </button>
      </div>
    </main>
  );
}

const card = "rounded-[24px] bg-white p-4 shadow-[0_16px_36px_rgba(153,97,0,0.16)]";

function BillArt() {
  const items: [string, number, number][] = [["Milk Bread", 20, 760], ["Cream Bun", 40, 600], ["Plum Cake", 6, 570]];
  return (
    <div className="relative">
      <div className={cn(card, "rotate-[-2deg]")}>
        <div className="flex items-center justify-between">
          <p className="text-[15px] font-bold">Sunrise Café</p>
          <span className="rounded-full bg-[#E5F5EC] px-2.5 py-1 text-[11px] font-bold text-[#1A8547]">Saved</span>
        </div>
        <p className="text-[11.5px] font-semibold text-[#4A4E57]">Bill #2481 · Today 9:42 AM</p>
        <div className="mt-3 space-y-2">
          {items.map(([n, q, a]) => (
            <p key={n} className="flex items-center justify-between rounded-[14px] bg-[#F7F5F1] px-3 py-2 text-[13px] font-semibold">
              <span>{n} <span className="text-[#666A73]">× {q}</span></span><span>₹{a}</span>
            </p>
          ))}
        </div>
        <p className="mt-3 flex items-center justify-between border-t border-dashed border-[#E2DDD2] pt-3 text-[15px] font-bold"><span>Total</span><span>₹1,930</span></p>
      </div>
      <span className="m-pop absolute -right-2 -bottom-5 flex items-center gap-1.5 rounded-full bg-[#22252A] px-3.5 py-2.5 text-[12px] font-bold text-white shadow-lg" style={{ animationDelay: "0.4s" }}>
        <Icon name="send" size={14} className="text-[#FAC02E]" />Sent on WhatsApp
      </span>
    </div>
  );
}

function StockArt() {
  const rows: [string, number, number, string][] = [["Milk Bread", 12, 0.24, "#D2452D"], ["Sweet Bun", 140, 0.7, "#FAC02E"], ["Butter Rusk", 86, 0.9, "#1A8547"]];
  return (
    <div className="relative">
      <div className={cn(card, "rotate-[1.5deg] space-y-3")}>
        <p className="text-[15px] font-bold">Stock today</p>
        {rows.map(([n, left, v, c]) => (
          <div key={n} className="flex items-center gap-3">
            <IconSq icon="wheat" tone="amber" size={36} />
            <div className="flex-1">
              <p className="flex justify-between text-[13px] font-semibold"><span>{n}</span><span>{left} left</span></p>
              <span className="mt-1.5 block h-[7px] overflow-hidden rounded-full bg-[#ECE6DA]"><span className="m-grow block h-full rounded-full" style={{ width: `${v * 100}%`, background: c }} /></span>
            </div>
          </div>
        ))}
      </div>
      <span className="m-pop absolute -top-5 -left-2 flex items-center gap-1.5 rounded-full bg-[#FDEDE3] px-3.5 py-2.5 text-[12px] font-bold text-[#B5532A] shadow-lg" style={{ animationDelay: "0.4s" }}>
        <Icon name="alert" size={14} />Bake 38 more Milk Bread
      </span>
    </div>
  );
}

function DuesArt() {
  return (
    <div className="relative">
      <div className={cn(card, "rotate-[-1.5deg]")}>
        <p className="text-[12px] font-semibold text-[#4A4E57]">To collect</p>
        <p className="text-[32px] leading-tight font-bold tracking-[-0.02em]">₹38,450</p>
        <div className="mt-3 flex items-center gap-3 rounded-[16px] bg-[#F7F5F1] p-3">
          <span className="grid size-9 place-items-center rounded-full bg-[#FFE9A8] text-[12px] font-bold">GM</span>
          <span className="flex-1 text-[13px] font-semibold">Green Mart<span className="block text-[11.5px] text-[#B5532A]">12 days late</span></span>
          <span className="text-[14px] font-bold">₹14,600</span>
        </div>
      </div>
      <div className="m-pop absolute -right-1 -bottom-16 max-w-[220px] rounded-[18px] rounded-br-[6px] bg-[#DCF8C6] px-3.5 py-2.5 text-[12px] font-semibold text-[#171A1F] shadow-lg" style={{ animationDelay: "0.4s" }}>
        Hi Green Mart, a gentle reminder of ₹14,600 due to Sunrise Bakers 🙏
      </div>
    </div>
  );
}
