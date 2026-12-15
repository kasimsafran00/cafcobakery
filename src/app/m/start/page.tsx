"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/components/ui/cn";
import { Card, Cta } from "@/components/mobile/onboard";
import { ASPECT, EveningScene, ShelfArt, ShopArt, VanArt, fit } from "@/components/mobile/scene";

const SLIDES = [
  { title: "Bill every shop\nin seconds", text: "Pick the shop, add the items, send.\nRates and GST fill in for you." },
  { title: "Restock before\nyou run out", text: "See what's selling fast and order\nfrom your suppliers on time." },
  { title: "Collect dues on\nevery route", text: "Every shop's dues in one place, with\na WhatsApp reminder ready to send." },
];

/** First-time intro after the splash: 3 slides (swipe or Continue), then account setup. */

export default function Intro() {
  const router = useRouter();
  const [i, setI] = useState(0);
  const touch = useRef<number | null>(null);
  // The ground line sits right where the card starts, so the picture always stands on it.
  const card = useRef<HTMLDivElement>(null);
  const [ground, setGround] = useState(560);
  useLayoutEffect(() => {
    const el = card.current; if (!el) return;
    const ro = new ResizeObserver(() => setGround(el.offsetTop));
    ro.observe(el); ro.observe(el.parentElement!);
    return () => ro.disconnect();
  }, []);
  const SPACE = `${ground}px - 120px`;
  useEffect(() => { router.prefetch("/m/start/account"); }, [router]);
  const last = i === SLIDES.length - 1;
  const go = (n: number) => setI(Math.max(0, Math.min(SLIDES.length - 1, n)));

  return (
    <main className="relative h-dvh overflow-hidden md:h-[912px]"
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => { if (touch.current == null) return; const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); touch.current = null; }}>
      <EveningScene ground={ground} moon="right-6 top-[120px] size-16">
        <div key={i} className="absolute inset-x-0 bottom-0 top-[110px]">
          {i === 0 && <ShopArt name="Sunrise Wholesale" width={fit(320, ASPECT.shop, SPACE)} />}
          {i === 1 && <ShelfArt width={fit(340, ASPECT.shelf, SPACE)} className="bottom-5" />}
          {i === 2 && <VanArt label="Sunrise" width={fit(350, ASPECT.van, SPACE)} className="-bottom-3" />}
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
      <Card ref={card} className="z-10 px-6 pt-12 pb-7">
        <div key={i} className="m-in">
          <h1 className="text-center text-[30px] leading-[1.15] font-bold tracking-[-0.02em] whitespace-pre-line text-[#171A1F]">{SLIDES[i].title}</h1>
          <p className="mt-3 text-center text-[15px] leading-[1.45] whitespace-pre-line text-[#6B6F76]">{SLIDES[i].text}</p>
        </div>
        <div className="mt-12"><Cta onClick={() => (last ? router.push("/m/start/account") : go(i + 1))}>{last ? "Let's get started" : "Continue"}</Cta></div>
      </Card>
    </main>
  );
}
