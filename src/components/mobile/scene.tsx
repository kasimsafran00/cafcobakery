"use client";

import { Shop, ShelfGoods, Van, EmptyPlot } from "@/components/onboarding/BakeryScene";
import { cn } from "@/components/ui/cn";

/** Evening sky, moon, stars, hills and ground from the desktop onboarding scene ("Open for business"). */
export function EveningScene({ ground = 0, bottom, moon = "right-6 top-[110px] size-16", children, className }: { ground?: number | string; bottom?: number; moon?: string; children?: React.ReactNode; className?: string }) {
  // Ground line measured from the top (ground) or, for full-height screens, from the bottom (bottom).
  const g = typeof ground === "number" ? `${ground}px` : ground;
  const hills = bottom != null ? { bottom: bottom - 10, height: 100 } : { top: `calc(${g} - 90px)`, height: 100 };
  const land = bottom != null ? { height: bottom } : { top: g };
  const starSpan = bottom != null ? 460 : typeof ground === "number" ? Math.max(80, ground - 150) : 200;
  return (
    <div aria-hidden className={cn("absolute inset-0 overflow-hidden bg-[linear-gradient(180deg,#3E2B4F_0%,#6E4A55_55%,#A9725E_100%)]", className)}>
      <span className={cn("absolute rounded-full bg-[#FDF1C7] shadow-[0_0_60px_14px_rgba(253,241,199,0.35)]", moon)} />
      {Array.from({ length: 14 }, (_, i) => (
        <span key={i} className="m-twinkle absolute rounded-full bg-[#FFF2CC]"
          style={{ left: `${(i * 97 + 30) % 96}%`, top: 60 + ((i * 53) % starSpan), width: i % 3 ? 3 : 5, height: i % 3 ? 3 : 5, opacity: i % 2 ? 0.5 : 0.9, animationDelay: `${(i % 5) * 0.6}s` }} />
      ))}
      <svg className="absolute inset-x-0 w-full" style={hills} viewBox="0 0 420 100" preserveAspectRatio="none">
        <path d="M0 60 C 90 10, 170 10, 250 50 S 360 20, 420 40 L420 100 L0 100 Z" fill="#7a5550" />
      </svg>
      <div className="absolute inset-x-0 bottom-0 bg-[#5e4538]" style={land}><div className="h-2.5 bg-[#4b362c]" /></div>
      {children && <div className="absolute inset-x-0" style={bottom != null ? { top: 0, bottom } : { top: 0, height: g }}>{children}</div>}
    </div>
  );
}

/** Width that keeps a picture inside the space above the card: min(width, available height x aspect). */
export const fit = (width: number, aspect: number, avail: string) => `min(${width}px, calc((${avail}) * ${aspect}))`;
export const ASPECT = { shop: 478 / 516, shelf: 249 / 229, van: 196 / 106 };

const dummy = { mode: "shop" as const, caption: { title: "", text: "" } };

/** The desktop shop front (sign, awning, window, door), standing on the ground line. */
export function ShopArt({ name, open = true, width, className }: { name: string; open?: boolean; width: number | string; className?: string }) {
  return (
    <div className={cn("absolute bottom-0 left-1/2 -translate-x-1/2", className)} style={{ width }}>
      <Shop {...dummy} crop signName={name} stocked open={open} night address="Kozhikode · 673001" />
    </div>
  );
}

/** Just the shop window with stocked shelves. */
export function ShelfArt({ width, className }: { width: number | string; className?: string }) {
  return (
    <div className={cn("absolute bottom-0 left-1/2 -translate-x-1/2", className)} style={{ width }}>
      <svg viewBox="38 173 249 229" className="w-full overflow-visible">
        <g className="anim-pop">
          <rect x="45" y="180" width="235" height="215" rx="8" fill="#a8865e" stroke="#8A4A28" strokeWidth="6" />
          <rect x="50" y="258" width="225" height="5" fill="#c08a55" />
          <rect x="50" y="330" width="225" height="5" fill="#c08a55" />
        </g>
        <ShelfGoods base={150} />
      </svg>
    </div>
  );
}

/** The delivery van driving in. */
export function VanArt({ label, width, className }: { label: string; width: number | string; className?: string }) {
  return (
    <div className={cn("absolute bottom-0 left-1/2 -translate-x-1/2", className)} style={{ width }}>
      <svg viewBox="440 400 196 106" className="w-full overflow-visible">
        <g transform="translate(0 0)"><Van label={label} base={200} /></g>
        <path d="M444 420 h28 M436 434 h34 M446 448 h22" stroke="#FFF7E8" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
      </svg>
    </div>
  );
}

/** "Reserved for" signpost with the owner's name. */
export function SignpostArt({ name, className }: { name: string; className?: string }) {
  return (
    <div className={cn("anim-plant absolute bottom-0 left-1/2 flex origin-bottom -translate-x-1/2 flex-col items-center", className)}>
      <div className="-rotate-3 rounded-lg border-2 border-[#8a5a3a] bg-[#fff8ea] px-4 py-2 text-center shadow-md">
        <p className="text-[8px] font-semibold tracking-[0.2em] text-[#6b5545]">RESERVED FOR</p>
        <p className="max-w-[160px] truncate text-[16px] font-extrabold text-[#2E1D13]">{name || "Your name"}</p>
      </div>
      <div className="h-16 w-2 bg-[#8a4a28]" />
    </div>
  );
}

/** The empty plot ("Almost there") before the shop is built. */
export function PlotArt({ width, className }: { width: number | string; className?: string }) {
  return (
    <div className={cn("absolute bottom-0 left-1/2 -translate-x-1/2 [&_p]:!text-[18px] [&_p]:!text-[#d9b08a] [&>div>div]:!w-full [&>div>div]:!border-[#d9b08a]", className)} style={{ width }}>
      <EmptyPlot />
    </div>
  );
}

/** Crew name badges walking in. */
export function CrewArt({ crew, className }: { crew: { initials: string; name: string; role: string; photo?: string }[]; className?: string }) {
  return (
    <div className={cn("absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3", className)}>
      {crew.slice(0, 3).map((c, i) => (
        <div key={c.name + i} style={{ transform: `rotate(${i % 2 ? 3 : -2}deg)`, marginLeft: i % 2 ? 40 : -20 }}>
          <div className="anim-walk flex items-center gap-2 rounded-full bg-white py-1.5 pr-4 pl-1.5 text-[13px] shadow-md" style={{ animationDelay: `${200 + i * 180}ms` }}>
            <span className="grid size-8 place-items-center rounded-full bg-[#f8c95a] text-[11px] font-bold">{c.initials}</span>
            <span className="font-semibold">{c.name}</span>
            <span className="text-[#6b5545]">{c.role}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
