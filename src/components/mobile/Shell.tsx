"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { cn } from "@/components/ui/cn";
import { MobileProvider, useMobile } from "./store";
import { Icon, Tap, TONES, type IconName } from "./ui";
import type { Tone } from "@/lib/mobile/data";

const NAV: { key: string; href: string; icon: IconName; label: string }[] = [
  { key: "home", href: "/m", icon: "grid", label: "Home" },
  { key: "sales", href: "/m/sales", icon: "chart", label: "Sales" },
  { key: "new", href: "", icon: "plus", label: "New bill" },
  { key: "stock", href: "/m/stock", icon: "box", label: "Stock" },
  { key: "dues", href: "/m/dues", icon: "wallet", label: "Dues" },
];

/** Screens without the floating nav: quick-action forms, onboarding, splash and login. */
export const bare = (p: string) => p.startsWith("/m/new") || p.startsWith("/m/start") || p === "/m/welcome" || p === "/m/login";

function activeKey(path: string) {
  if (path === "/m") return "home";
  if (path.startsWith("/m/sales")) return "sales";
  if (path.startsWith("/m/stock")) return "stock";
  if (path.startsWith("/m/dues")) return "dues";
  return "";
}

function NavBar() {
  const path = usePathname();
  const { menuOpen, setMenuOpen } = useMobile();
  useEffect(() => setMenuOpen(false), [path, setMenuOpen]);
  const act = activeKey(path);
  if (bare(path)) return null;
  const idx = NAV.findIndex((n) => n.key === act);
  return (
    <nav aria-label="Main" className="fixed bottom-[max(22px,env(safe-area-inset-bottom))] left-1/2 z-40 -translate-x-1/2">
      <div className="relative flex items-center gap-2 rounded-full border border-[#ECE8E0] bg-white p-[7px] shadow-[0_10px_30px_rgba(89,71,38,0.14)]">
        {/* Sliding dark circle behind the active tab */}
        {idx >= 0 && (
          <span aria-hidden className="absolute top-[7px] left-[7px] size-[52px] rounded-full bg-[#22252A] transition-transform duration-[420ms] ease-[cubic-bezier(0.3,0.7,0.3,1)]"
            style={{ transform: `translateX(${idx * 60}px)` }} />
        )}
        {NAV.map((n) => {
          const on = n.key === act;
          if (n.key === "new")
            return (
              <Tap key={n.key} label={menuOpen ? "Close quick actions" : "Quick actions"} onClick={() => setMenuOpen(!menuOpen)}
                className={cn("relative grid size-[52px] place-items-center rounded-full transition-colors duration-300", menuOpen ? "bg-[#22252A] text-[#FAC02E]" : "bg-[#FAC02E] text-[#171A1F] shadow-[0_4px_14px_rgba(222,160,20,0.35)]")}>
                <Icon name="plus" size={24} stroke={2.2} className={cn("transition-transform duration-300 ease-[cubic-bezier(0.3,0.7,0.3,1)]", menuOpen && "rotate-45")} />
              </Tap>
            );
          return (
            <Tap key={n.key} href={n.href} label={n.label}
              className={cn("relative grid size-[52px] place-items-center rounded-full transition-colors duration-300", on ? "text-white" : "border border-[#ECE8E0] bg-[#F7F5F1] text-[#171A1F]", on && "border-transparent bg-transparent")}>
              <Icon name={n.icon} size={21} className={cn(on && "m-pop")} key={on ? "on" : "off"} />
            </Tap>
          );
        })}
      </div>
    </nav>
  );
}

const ACTIONS: { label: string; sub: string; icon: IconName; tone: Tone; go: string }[] = [
  { label: "New bill", sub: "Sell to a customer", icon: "receipt", tone: "amber", go: "/m/new/bill" },
  { label: "Record payment", sub: "Money received", icon: "coins", tone: "green", go: "/m/new/payment" },
  { label: "Add stock", sub: "Today's baking", icon: "box", tone: "blue", go: "/m/new/stock" },
  { label: "Purchase order", sub: "Buy from supplier", icon: "cart", tone: "rust", go: "/m/new/purchase" },
  { label: "Add customer", sub: "New shop or hotel", icon: "users", tone: "violet", go: "/m/new/customer" },
  { label: "Plan delivery", sub: "Assign a route", icon: "truck", tone: "grey", go: "/m/new/delivery" },
];

/** Quick actions menu that pops up above the floating nav when + is tapped. */
function QuickActions() {
  const { menuOpen, setMenuOpen } = useMobile();
  const router = useRouter();
  const pick = (go: string) => {
    setMenuOpen(false);
    router.push(go);
  };
  return (
    <div className={cn("fixed inset-0 z-[35] transition-[visibility] duration-300", menuOpen ? "visible" : "invisible")} aria-hidden={!menuOpen}>
      <button type="button" aria-label="Close quick actions" onClick={() => setMenuOpen(false)}
        className={cn("absolute inset-0 bg-[#171A1F]/45 transition-opacity duration-300", menuOpen ? "opacity-100" : "opacity-0")} />
      <div role="menu" aria-label="Quick actions"
        className={cn("absolute bottom-[calc(max(22px,env(safe-area-inset-bottom))+84px)] left-1/2 w-[calc(100%-40px)] max-w-[380px] -translate-x-1/2 origin-bottom rounded-[30px] bg-white px-4 pt-[18px] pb-4 shadow-[0_16px_40px_rgba(26,20,10,0.18)] transition-[opacity,scale,translate] duration-300 ease-[cubic-bezier(0.3,0.7,0.3,1)]",
          menuOpen ? "translate-y-0 scale-100 opacity-100" : "translate-y-4 scale-95 opacity-0")}>
        <p className="text-[19px] font-bold text-[#171A1F]">Quick actions</p>
        <p className="text-[12.5px] font-semibold text-[#4A4E57]">What do you want to do?</p>
        <div className="mt-3.5 grid grid-cols-2 gap-2.5">
          {ACTIONS.map((a, i) => {
            const [bg, fg] = TONES[a.tone];
            const hi = i === 0;
            return (
              <button key={a.label} role="menuitem" type="button" onClick={() => pick(a.go)}
                className={cn("m-press rounded-[22px] p-3.5 text-left", hi ? "bg-[linear-gradient(135deg,#FFE18C,#FFF7E3)]" : "border border-[#ECE8E0] bg-[#F7F5F1]")}>
                <span className="grid size-10 place-items-center rounded-[14px]" style={{ background: hi ? "#fff" : bg, color: fg }}><Icon name={a.icon} size={19} /></span>
                <span className="mt-2.5 block text-[14.5px] font-semibold text-[#171A1F]">{a.label}</span>
                <span className={cn("block text-[11.5px] font-semibold", hi ? "text-[#4F3F12]" : "text-[#4A4E57]")}>{a.sub}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Toasts() {
  const { toasts } = useMobile();
  return (
    <div className="pointer-events-none fixed top-[max(16px,env(safe-area-inset-top))] left-1/2 z-[60] w-full max-w-[420px] -translate-x-1/2 space-y-2 px-5">
      {toasts.map((t) => (
        <div key={t.id} role="status" className="fx-toast flex items-center gap-2 rounded-full bg-[#22252A] px-4 py-3 text-[13.5px] font-semibold text-white shadow-lg">
          <span className="grid size-5 place-items-center rounded-full bg-[#FAC02E] text-[#171A1F]"><Icon name="check" size={12} stroke={3} /></span>
          {t.text}
        </div>
      ))}
    </div>
  );
}

export function MobileShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return (
    <MobileProvider>
      <div className="m-app min-h-dvh bg-[#E9E6E0] text-[#171A1F]">
        <div className="relative mx-auto min-h-dvh w-full max-w-[420px] overflow-x-clip bg-[#F5F3EF] md:my-6 md:min-h-[912px] md:overflow-hidden md:rounded-[44px] md:shadow-[0_30px_80px_rgba(0,0,0,0.18)]">
          {children}
          {/* Bottom fade under the floating nav */}
          {!bare(path) && <div aria-hidden className="pointer-events-none fixed bottom-0 left-1/2 z-30 h-[150px] w-full max-w-[420px] -translate-x-1/2 bg-[linear-gradient(to_bottom,rgba(245,243,239,0),rgba(245,243,239,0.92)_55%,#F5F3EF)]" />}
        </div>
        <QuickActions />
        <NavBar />
        <Toasts />
      </div>
    </MobileProvider>
  );
}
