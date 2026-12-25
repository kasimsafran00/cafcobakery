"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/onboarding/Logo";
import { readOnboard } from "@/components/mobile/onboard";
import { EveningScene, VanArt } from "@/components/mobile/scene";

/**
 * Splash intro (matches Figma 00a → 00b → 00c → Login):
 * badge pops in with a spring and a little twist, rings ripple out, tagline rises,
 * loading dots bounce, then the badge flies to its spot on the login screen.
 */
export default function Splash() {
  const router = useRouter();
  const badge = useRef<HTMLSpanElement>(null);
  const [exit, setExit] = useState<{ x: number; y: number; s: number } | null>(null);

  // First visit goes to the intro + setup; owners who finished it go to login.
  const target = () => (readOnboard().done ? "/m/login" : "/m/start");

  useEffect(() => {
    router.prefetch(target());
    const t = setTimeout(leave, 2750);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function leave() {
    const el = badge.current;
    const host = el?.closest(".m-app > div") as HTMLElement | null;
    if (!el || !host || exit) return router.replace(target());
    const r = el.getBoundingClientRect();
    const h = host.getBoundingClientRect();
    const safeTop = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--sat")) || 0;
    const size = 96;
    const tx = h.left + 20 + size / 2 - (r.left + r.width / 2);
    const ty = Math.max(h.top, 0) + Math.max(70, safeTop + 40) + size / 2 - (r.top + r.height / 2);
    setExit({ x: tx, y: ty, s: size / r.width });
    document.documentElement.dataset.fromSplash = "1";
    setTimeout(() => router.replace(target()), 520);
  }

  return (
    <button type="button" aria-label="Continue" onClick={leave}
      className="relative flex min-h-dvh w-full flex-col items-center overflow-hidden md:min-h-[912px]">
      <EveningScene bottom={142} moon="right-8 top-[90px] size-14">
        <VanArt label="CAFCO" width={150} />
      </EveningScene>
      {/* ripples */}
      <span aria-hidden className={`absolute top-[44%] left-1/2 transition-opacity duration-300 ${exit ? "opacity-0" : ""}`}>
        {[0, 1, 2].map((i) => (
          <span key={i} className="m-ripple absolute size-[520px] rounded-full border-[40px] border-white/10" style={{ animationDelay: `${0.5 + i * 0.7}s` }} />
        ))}
        <span className="m-halo absolute size-[250px] rounded-full bg-white/10" />
      </span>

      <div className="relative mt-[calc(44dvh-84px)] flex flex-col items-center md:mt-[316px]">
        <span ref={badge}
          className="block transition-transform duration-500 ease-[cubic-bezier(0.6,0,0.2,1)]"
          style={exit ? { transform: `translate(${exit.x}px, ${exit.y}px) scale(${exit.s})` } : undefined}>
          <span className="m-splash-pop relative grid size-[168px] place-items-center overflow-hidden rounded-[48px] bg-white shadow-[0_24px_48px_rgba(0,0,0,0.35)]">
            <Logo size={1.05} />
            <span aria-hidden className="m-shine pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/80 to-transparent" />
          </span>
        </span>
        <div className={`flex flex-col items-center transition-[opacity,transform] duration-300 ${exit ? "translate-y-3 opacity-0" : ""}`}>
          <p className="m-rise mt-7 text-[18px] font-bold text-white" style={{ animationDelay: "0.85s" }}>Your wholesale business, in your pocket</p>
          <p className="m-rise mt-1 text-[13.5px] font-medium text-white/85" style={{ animationDelay: "1s" }}>Sales · Stock · Dues · Deliveries</p>
        </div>
      </div>

      <div className={`absolute bottom-[max(36px,env(safe-area-inset-bottom))] flex flex-col items-center gap-3 transition-opacity duration-300 ${exit ? "opacity-0" : ""}`}>
        <span className="m-rise flex gap-2" style={{ animationDelay: "1.1s" }}>
          {[0, 1, 2].map((i) => <span key={i} className="m-load-dot h-2 w-2 rounded-full bg-white" style={{ animationDelay: `${1.1 + i * 0.15}s` }} />)}
        </span>
        <span className="m-rise text-[12px] font-medium text-white/80" style={{ animationDelay: "1.2s" }}>Made for bakery wholesalers in Kerala</span>
      </div>
    </button>
  );
}
