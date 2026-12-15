"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/components/ui/cn";
import { Card, Cta } from "@/components/mobile/onboard";
import { ASPECT, EveningScene, ShelfArt, ShopArt, VanArt, fit } from "@/components/mobile/scene";

const SLIDES = [
  { title: "Bill every shop\nin seconds", text: "Pick the shop, add the items, send.\nRates and GST fill in for you." },
  { title: "Restock before\nyou run out", text: "See what's selling fast and order\nfrom your suppliers on time." },
  { title: "Collect dues on\nevery route", text: "Every shop's dues in one place, with\na WhatsApp reminder ready to send." },
];

/** First-time intro after the splash: 3 slides (swipe or Continue), then account setup. */
const GROUND = "min(calc(100dvh - 384px), 528px)";
const SPACE = `${GROUND} - 130px`;

export default function Intro() {
  const router = useRouter();
  const [i, setI] = useState(0);
  const touch = useRef<number | null>(null);
  useEffect(() => { router.prefetch("/m/start/account"); }, [router]);
  const last = i === SLIDES.length - 1;
  const go = (n: number) => setI(Math.max(0, Math.min(SLIDES.length - 1, n)));

  return (
    <main className="relative h-dvh overflow-hidden md:h-[912px]"
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => { if (touch.current == null) return; const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); touch.current = null; }}>
      <EveningScene ground={GROUND} moon="right-6 top-[120px] size-16">
        <div key={i} className="absolute inset-x-0 bottom-0 top-[110px]">
          {i === 0 && <ShopArt name="Sunrise Wholesale" width={fit(268, ASPECT.shop, SPACE)} />}
          {i === 1 && <ShelfArt width={fit(312, ASPECT.shelf, SPACE)} className="bottom-5" />}
          {i === 2 && <VanArt label="Sunrise" width={fit(310, ASPECT.van, SPACE)} className="-bottom-3" />}
        </div>
      </EveningScene>
      <header className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-6 pt-[max(68px,calc(env(safe-area-inset-top)+24px))]">
        <div className="flex gap-1.5" role="tablist" aria-label="Slides">
          {SLIDES.map((s, n) => (
            <button key={n} type="button" role="tab" aria-selected={i === n} aria-label={`Slide ${n + 1}`} onClick={() => go(n)}
              className={cn("h-1.5 rounded-full transition-[width,background-color] duration-300", i === n ? "w-6 bg-white" : "w-1.5 bg-white/35")} />
          ))}
        </div>
        <Link href="/m/start/account" className="m-press text-[14px] font-medium text-white">Skip</Link>
      </header>
      <Card className="z-10 h-[372px] px-6 pt-11 pb-6">
        <div key={i} className="m-in">
          <h1 className="text-center text-[30px] leading-[1.15] font-bold tracking-[-0.02em] whitespace-pre-line text-[#171A1F]">{SLIDES[i].title}</h1>
          <p className="mt-3 text-center text-[15px] leading-[1.45] whitespace-pre-line text-[#6B6F76]">{SLIDES[i].text}</p>
        </div>
        <div className="mt-auto"><Cta onClick={() => (last ? router.push("/m/start/account") : go(i + 1))}>{last ? "Let's get started" : "Continue"}</Cta></div>
      </Card>
    </main>
  );
}
