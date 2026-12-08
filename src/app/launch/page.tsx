"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/onboarding/Logo";
import { useOnboarding } from "@/lib/onboarding/store";

const STEPS = ["Kneading your bakery data", "Letting your stock rise", "Baking your reports", "Slicing it into your dashboard"];
const DURATION = 5600;

/** The four slices of the loaf, each becomes one dashboard tile. */
const TILES = [
  { label: "Sales", color: "#F7BE2F", icon: "M4 17l5-5 4 3 7-8M14 7h6v6", bars: [40, 65, 50, 85] },
  { label: "Stock", color: "#ffd98a", icon: "M4 8l8-4 8 4-8 4-8-4zM4 8v8l8 4 8-4V8M12 12v8", bars: [80, 60, 70, 45] },
  { label: "Orders", color: "#f3a65a", icon: "M6 4h12v16l-3-2-3 2-3-2-3 2zM9 9h6M9 13h6", bars: [30, 55, 75, 60] },
  { label: "Deliveries", color: "#e88a4a", icon: "M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z", bars: [50, 70, 40, 90] },
];

/**
 * Hand-off from onboarding to the dashboard: a ball of dough drops in and
 * rises, bakes into a golden loaf, the loaf is sliced and every slice flies
 * into place as a tile of a mini dashboard, which then zooms open.
 */
export default function LaunchPage() {
  const router = useRouter();
  const { state, hydrated } = useOnboarding();
  const [step, setStep] = useState(0);
  const name = hydrated ? state.business?.name : undefined;

  useEffect(() => {
    router.prefetch("/dashboard");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const total = reduced ? 1400 : DURATION;
    const marks = [0.22, 0.42, 0.62].map((f) => f * total);
    const timers = marks.map((t, i) => setTimeout(() => setStep(i + 1), t));
    timers.push(setTimeout(() => router.replace("/dashboard"), total));
    return () => timers.forEach(clearTimeout);
  }, [router]);

  return (
    <main className="lx-root relative flex h-dvh flex-col items-center justify-center overflow-hidden bg-[#1f140d]" aria-busy="true">
      {/* warm oven glow and drifting flour */}
      <div aria-hidden className="lx-glow absolute top-[calc(50%-450px)] left-[calc(50%-450px)] size-[900px] rounded-full bg-[radial-gradient(circle,rgba(247,190,47,0.28)_0%,rgba(217,138,31,0.12)_35%,transparent_65%)]" />
      <div aria-hidden className="absolute inset-0">
        {Array.from({ length: 22 }, (_, i) => (
          <span
            key={i}
            className="lx-flour absolute bottom-[-10px] rounded-full bg-[#fff2d6]"
            style={{
              left: `${(i * 37) % 100}%`,
              width: 3 + (i % 3) * 2,
              height: 3 + (i % 3) * 2,
              animationDelay: `${(i * 0.31) % 3}s`,
              animationDuration: `${4 + (i % 4)}s`,
            }}
          />
        ))}
      </div>

      <div className="lx-zoom relative z-10 flex flex-col items-center">
        <div className="lx-logo mb-6">
          <Logo tone="light" size="sm" />
        </div>

        {/* Stage */}
        <div aria-hidden className="relative h-[300px] w-[min(520px,88vw)]">
          {/* mini dashboard frame that the slices land in */}
          <div className="lx-frame absolute inset-0 overflow-hidden rounded-[22px] border border-[#f7be2f]/30 bg-[#2b1c12]/80 shadow-[0_30px_80px_rgba(0,0,0,0.45)]">
            <div className="absolute inset-y-0 left-0 flex w-[18%] flex-col gap-2 bg-[#20150e] p-3">
              <span className="mb-2 h-3 w-10 rounded-full bg-[#f7be2f]" />
              {[0, 1, 2, 3, 4].map((i) => (
                <span key={i} className="lx-nav h-2.5 rounded-full bg-[#fff2d6]/15" style={{ animationDelay: `${2.6 + i * 0.07}s` }} />
              ))}
            </div>
            <div className="absolute top-3 right-4 left-[calc(18%+16px)] flex items-center justify-between">
              <span className="truncate text-[13px] font-semibold text-[#fff2d6]">{name ?? "Your bakery"}</span>
              <span className="size-6 rounded-full bg-[#f7be2f]/80" />
            </div>
            {/* trend line along the bottom */}
            <svg className="absolute right-4 bottom-4 left-[calc(18%+16px)] h-[70px]" viewBox="0 0 300 70" preserveAspectRatio="none">
              <path className="lx-area" d="M0 60 C 40 55, 60 30, 100 38 S 170 50, 200 26 S 260 12, 300 8 L300 70 L0 70 Z" fill="rgba(247,190,47,0.14)" />
              <path className="lx-line" pathLength={1} d="M0 60 C 40 55, 60 30, 100 38 S 170 50, 200 26 S 260 12, 300 8" fill="none" stroke="#F7BE2F" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </div>

          {/* dough → loaf */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <span className="lx-puff absolute top-1/2 left-1/2 -mt-[90px] -ml-[90px] size-[180px] rounded-full border-[6px] border-[#fff2d6]/60" />
            <div className="lx-dough size-[140px] rounded-[50%_50%_46%_46%] bg-[radial-gradient(circle_at_35%_30%,#fffaf0,#f1dfbd_60%,#dcc39a)] shadow-[inset_-8px_-10px_20px_rgba(160,120,70,0.35)]" />
            <svg className="lx-loaf absolute top-[calc(50%-66px)] left-[calc(50%-120px)] w-[240px] overflow-visible" viewBox="0 0 220 120">
              <defs>
                <linearGradient id="crust" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#f2b35a" />
                  <stop offset="1" stopColor="#b8621f" />
                </linearGradient>
              </defs>
              <path d="M14 96 C 6 40, 70 12, 110 12 S 214 40, 206 96 C 200 110, 20 110, 14 96 Z" fill="url(#crust)" />
              {[60, 98, 136].map((x, i) => (
                <path key={x} className="lx-score" style={{ animationDelay: `${1.75 + i * 0.12}s` }} pathLength={1} d={`M${x} 64 q 14 -22 30 -28`} stroke="#ffe4b0" strokeWidth="6" strokeLinecap="round" fill="none" />
              ))}
              <g className="lx-steam" fill="none" stroke="#fff2d6" strokeWidth="4" strokeLinecap="round" opacity="0.8">
                <path d="M80 4 c-8 -10 8 -14 0 -26" />
                <path d="M110 0 c-8 -10 8 -14 0 -26" style={{ animationDelay: ".3s" }} />
                <path d="M140 4 c-8 -10 8 -14 0 -26" style={{ animationDelay: ".6s" }} />
              </g>
            </svg>
          </div>

          {/* slices fly out and become tiles */}
          <div className="absolute top-[44px] right-4 left-[calc(18%+16px)] grid grid-cols-4 gap-2.5">
            {TILES.map((t, i) => (
              <div
                key={t.label}
                className="lx-tile rounded-xl bg-[#fff7e8] p-2.5"
                style={{ "--d": `${2.75 + i * 0.12}s`, "--fx": `${(1.5 - i) * 95}px`, "--r": `${(i - 1.5) * 18}deg` } as React.CSSProperties}
              >
                <span className="grid size-6 place-items-center rounded-lg" style={{ background: t.color }}>
                  <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="#2E1D13" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d={t.icon} />
                  </svg>
                </span>
                <p className="mt-1.5 truncate text-[10px] font-semibold text-[#2E1D13]">{t.label}</p>
                <div className="mt-1.5 flex h-7 items-end gap-[3px]">
                  {t.bars.map((h, j) => (
                    <span key={j} className="lx-bar w-full rounded-sm" style={{ height: `${h}%`, background: t.color, animationDelay: `${3.2 + i * 0.12 + j * 0.06}s` }} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* words + bun progress */}
        <h1 className="h-display mt-9 px-6 text-center text-[clamp(26px,3vw,40px)] leading-tight text-[#fff6e6]">
          Baking {name ? <span className="text-brand">{name}</span> : "your bakery"}
        </h1>
        <p key={step} className="lx-msg mt-2 h-6 text-sm font-medium text-[#e9d4b8]" aria-live="polite">
          {STEPS[step]}…
        </p>
        <div aria-hidden className="mt-5 flex gap-3">
          {STEPS.map((_, i) => (
            <span
              key={i}
              className={`h-3.5 w-6 rounded-[50%_50%_40%_40%] transition-all duration-500 ${
                i <= step ? "scale-110 bg-gradient-to-b from-[#f7c56a] to-[#c46f25] shadow-[0_0_14px_rgba(247,190,47,0.6)]" : "bg-[#fff2d6]/15"
              }`}
            />
          ))}
        </div>
      </div>

      {/* wash to the dashboard's light canvas */}
      <div aria-hidden className="lx-wash pointer-events-none absolute inset-0 z-20 bg-canvas" />
    </main>
  );
}
