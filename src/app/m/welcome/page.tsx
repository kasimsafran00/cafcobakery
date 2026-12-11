"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Logo } from "@/components/onboarding/Logo";

/** Splash screen shown when a phone user taps Get Started. Moves on to login after ~2.2s (tap to skip). */
export default function Splash() {
  const router = useRouter();
  useEffect(() => {
    router.prefetch("/m/login");
    const t = setTimeout(() => router.replace("/m/login"), 2200);
    return () => clearTimeout(t);
  }, [router]);
  return (
    <button type="button" aria-label="Continue" onClick={() => router.replace("/m/login")}
      className="relative flex min-h-dvh w-full flex-col items-center overflow-hidden bg-[linear-gradient(180deg,#FFD45C,#FAB820)] md:min-h-[912px]">
      {[520, 380, 250].map((r, i) => (
        <span key={r} aria-hidden className="m-ring absolute top-[44%] left-1/2 rounded-full bg-white"
          style={{ width: r, height: r, marginLeft: -r / 2, marginTop: -r / 2, opacity: [0.1, 0.14, 0.2][i], animationDelay: `${i * 0.15}s` }} />
      ))}
      <div className="relative mt-[calc(44dvh-84px)] flex flex-col items-center md:mt-[316px]">
        <span className="m-splash-badge grid size-[168px] place-items-center rounded-[48px] bg-white shadow-[0_24px_48px_rgba(153,97,0,0.28)]">
          <Logo size={1.05} />
        </span>
        <p className="m-splash-text mt-7 text-[17px] font-semibold text-[#3A2D0A]">Your bakery, in your pocket</p>
        <p className="m-splash-text mt-1 text-[13px] font-semibold text-[#6B5317]" style={{ animationDelay: "0.55s" }}>Sales · Stock · Dues · Deliveries</p>
      </div>
      <div className="absolute bottom-[max(56px,env(safe-area-inset-bottom))] flex flex-col items-center gap-3">
        <span className="flex gap-2">
          {[0, 1, 2].map((i) => <span key={i} className="m-load-dot h-2 w-2 rounded-full bg-[#22252A]" style={{ animationDelay: `${i * 0.18}s` }} />)}
        </span>
        <span className="text-[12px] font-semibold text-[#6B5317]">Made for bakery wholesalers in Kerala</span>
      </div>
    </button>
  );
}
