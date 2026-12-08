"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/onboarding/Logo";
import { useOnboarding } from "@/lib/onboarding/store";

const STEPS = ["Firing up the ovens", "Stocking your shelves", "Loading the delivery van", "Opening your dashboard"];
const DURATION = 4400;

/**
 * Animated hand-off between finishing onboarding and the dashboard:
 * night turns to morning, the oven bakes a loaf, the van drives off,
 * then we go to the dashboard.
 */
export default function LaunchPage() {
  const router = useRouter();
  const { state, hydrated } = useOnboarding();
  const [step, setStep] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const name = state.business?.name;

  useEffect(() => {
    router.prefetch("/dashboard");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const total = reduced ? 1200 : DURATION;
    const timers = STEPS.slice(1).map((_, i) => setTimeout(() => setStep(i + 1), ((i + 1) * total) / STEPS.length));
    timers.push(setTimeout(() => setLeaving(true), total - 350));
    timers.push(setTimeout(() => router.replace("/dashboard"), total));
    return () => timers.forEach(clearTimeout);
  }, [router]);

  return (
    <main
      className={`ld-root relative flex h-dvh flex-col items-center justify-center overflow-hidden transition-opacity duration-300 ${leaving ? "opacity-0" : "opacity-100"}`}
      aria-busy="true"
      aria-live="polite"
    >
      {/* Sky: evening fades to morning while we load */}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-[#fdf3e1] to-[#f8e4c0]" />
      <div aria-hidden className="ld-night absolute inset-0 bg-gradient-to-b from-[#3d2d4a] via-[#6e4a55] to-[#a9725e]" />
      <div aria-hidden className="ld-sun absolute left-1/2 size-[110px] -translate-x-1/2 rounded-full bg-[#fde3a0] shadow-[0_0_90px_30px_rgba(253,227,160,0.55)]" />
      <div aria-hidden className="ld-cloud absolute top-[16%] h-8 w-36 rounded-full bg-white/70" />
      <div aria-hidden className="ld-cloud ld-cloud-2 absolute top-[26%] h-6 w-24 rounded-full bg-white/60" />

      {/* Ground and road */}
      <svg aria-hidden className="absolute inset-x-0 bottom-[22%] h-[20%] w-full" viewBox="0 0 1440 200" preserveAspectRatio="none">
        <path d="M0 120 C 240 40, 420 40, 640 100 S 1100 20, 1440 70 L1440 200 L0 200 Z" fill="#f4d9a6" />
      </svg>
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-[23%] bg-[#e3c695]">
        <div className="h-3 bg-[#d4b380]" />
        <div className="ld-road mt-[4%] h-1.5 w-full opacity-60" />
      </div>

      {/* The van drives across the road */}
      <div aria-hidden className="ld-van absolute bottom-[calc(23%-118px)] z-20 w-[190px] drop-shadow-[0_10px_14px_rgba(46,29,19,0.35)] sm:w-[240px] lg:bottom-[calc(23%-140px)] lg:w-[260px]">
        <Van label={name ?? "CAFCO"} />
      </div>

      {/* Oven bakes a loaf */}
      <div aria-hidden className="relative z-10 mb-6 w-[min(220px,50vw)]">
        <Oven />
      </div>

      <div className="relative z-10 mx-6 flex flex-col items-center rounded-[28px] bg-card/90 px-10 py-7 text-center shadow-[0_20px_50px_rgba(46,29,19,0.18)] backdrop-blur-sm">
        <Logo />
        <h1 className="h-display mt-5 text-[clamp(28px,3vw,42px)] leading-tight text-espresso">
          {hydrated && name ? (
            <>
              Opening <span className="text-honey">{name}</span>
            </>
          ) : (
            <>
              Opening your <span className="text-honey">bakery</span>
            </>
          )}
        </h1>
        <p key={step} className="ld-msg mt-2 h-6 text-sm font-medium text-cocoa">
          {STEPS[step]}…
        </p>
        <div className="mt-5 h-2 w-[min(320px,70vw)] overflow-hidden rounded-full bg-[#ecdcbf]">
          <div className="ld-bar h-full rounded-full bg-gradient-to-r from-brand to-honey" />
        </div>
      </div>
    </main>
  );
}

function Oven() {
  return (
    <svg viewBox="0 0 220 200" className="w-full overflow-visible">
      {/* chimney with steam */}
      <rect x="140" y="22" width="24" height="60" rx="3" fill="#8A4A28" />
      <rect x="136" y="16" width="32" height="10" rx="3" fill="#5A3524" />
      <g fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.9">
        <path className="ld-steam" d="M146 12 c-10 -12 10 -18 0 -32" />
        <path className="ld-steam ld-steam-2" d="M158 10 c-10 -12 10 -18 0 -32" />
      </g>
      {/* dome */}
      <path d="M18 168 C 18 30, 202 30, 202 168 Z" fill="#c8693c" stroke="#8A4A28" strokeWidth="6" strokeLinejoin="round" />
      <g stroke="#a9542d" strokeWidth="4" strokeLinecap="round" opacity="0.75">
        <path d="M52 92 h24 M96 72 h30 M146 90 h22 M40 126 h22 M162 124 h22 M80 104 h18" />
      </g>
      {/* mouth with fire glow */}
      <path d="M62 168 C 62 108, 158 108, 158 168 Z" fill="#2E1D13" />
      <ellipse className="ld-fire" cx="110" cy="162" rx="36" ry="12" fill="#F7BE2F" />
      <ellipse className="ld-fire ld-fire-2" cx="110" cy="162" rx="20" ry="8" fill="#ffe7a3" />
      {/* base */}
      <rect x="6" y="166" width="208" height="20" rx="6" fill="#5A3524" />
      {/* loaf comes out onto the ledge */}
      <g className="ld-loaf">
        <path d="M78 168 C 78 140, 142 140, 142 168 Z" fill="#e3a052" stroke="#b9702c" strokeWidth="3" />
        <path d="M94 152 l8 -7 M108 149 l8 -7 M122 152 l8 -7" stroke="#fff4dd" strokeWidth="3.5" strokeLinecap="round" />
      </g>
      <g className="ld-sparkle" fill="#F7BE2F">
        <circle cx="70" cy="140" r="3" />
        <circle cx="152" cy="136" r="3.5" />
        <circle cx="160" cy="154" r="2.5" />
      </g>
    </svg>
  );
}

function Van({ label }: { label: string }) {
  const text = label.length > 14 ? label.slice(0, 13).trim() + "…" : label;
  return (
    <svg viewBox="0 0 150 78" className="w-full overflow-visible">
      {/* shadow on the road */}
      <ellipse cx="74" cy="70" rx="70" ry="5" fill="#2E1D13" opacity="0.25" />
      <g className="ld-bounce">
        {/* cargo box in brand yellow */}
        <rect x="2" y="4" width="98" height="50" rx="8" fill="#F7BE2F" stroke="#2E1D13" strokeWidth="3.5" />
        <rect x="10" y="12" width="82" height="22" rx="5" fill="#FFF7E8" />
        <text x="51" y="27.5" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#2E1D13" fontFamily="var(--font-inter)">
          {text}
        </text>
        <path d="M14 42 c6 -6 14 -6 20 0 M24 42 v-6" stroke="#2E1D13" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        {/* cab */}
        <path d="M100 18 h24 l22 20 v16 h-46 z" fill="#2E1D13" stroke="#2E1D13" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M106 23 h16 l15 14 h-31 z" fill="#bfe3f5" />
        <rect x="140" y="44" width="7" height="5" rx="1.5" fill="#ffe7a3" className="ld-light" />
        <rect x="104" y="42" width="8" height="2.5" rx="1" fill="#F7BE2F" />
      </g>
      <g className="ld-wheel" style={{ transformOrigin: "32px 58px" }}>
        <circle cx="32" cy="58" r="12" fill="#2E1D13" />
        <circle cx="32" cy="58" r="5" fill="#FFF7E8" />
        <path d="M32 48 v20 M22 58 h20" stroke="#F7BE2F" strokeWidth="2.5" />
      </g>
      <g className="ld-wheel" style={{ transformOrigin: "120px 58px" }}>
        <circle cx="120" cy="58" r="12" fill="#2E1D13" />
        <circle cx="120" cy="58" r="5" fill="#FFF7E8" />
        <path d="M120 48 v20 M110 58 h20" stroke="#F7BE2F" strokeWidth="2.5" />
      </g>
      <g className="ld-puff" fill="#fff">
        <circle cx="-6" cy="50" r="6" />
        <circle cx="-18" cy="45" r="4.5" />
      </g>
    </svg>
  );
}
