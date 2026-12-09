"use client";

import Link from "next/link";
import { StartLink } from "./StartLink";
import { useEffect, useState } from "react";
import { Logo } from "@/components/onboarding/Logo";
import { cn } from "@/components/ui/cn";
import { scrollToId } from "./motion";

export const LINKS = [
  { id: "home", label: "Home", covers: ["home", "features"] },
  { id: "about", label: "About", covers: ["about"] },
  { id: "pricing", label: "Pricing", covers: ["pricing"] },
  { id: "faq", label: "FAQ", covers: ["faq"] },
  { id: "contact", label: "Contact", covers: ["contact", "footer"] },
];

/** Glass pill nav that stays on top; the link for the section in view is highlighted. */
export function Nav() {
  const [active, setActive] = useState("home");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const ids = LINKS.flatMap((l) => l.covers);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const link = LINKS.find((l) => l.covers.includes(e.target.id));
          if (link) setActive(link.id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const go = (id: string) => {
    setOpen(false);
    scrollToId(id);
  };

  return (
    <div className="sticky top-0 z-40 h-0">
      <nav
        aria-label="Main"
        className={cn(
          "fx-nav-drop absolute top-3 right-3 left-3 flex h-16 items-center justify-between rounded-[32px] border border-[#eadbc4] pr-2.5 pl-4 backdrop-blur-[16px] transition-[background-color,box-shadow,top] duration-500 lg:top-6 lg:right-[70px] lg:left-[70px] lg:pl-5",
          scrolled
            ? "bg-white/90 shadow-[0_14px_34px_rgba(115,64,20,0.16)] lg:top-4"
            : "bg-white/72 shadow-[0_8px_24px_rgba(115,64,20,0.10)]",
        )}
      >
        <button type="button" onClick={() => go("home")} aria-label="CAFCO home" className="fx-wiggle-hover">
          <span className="fx-wiggle block">
            <Logo size={0.737} />
          </span>
        </button>
        <ul className="hidden items-center gap-9 lg:ml-[221px] lg:flex">
          {LINKS.map((l) => {
            const on = active === l.id;
            return (
              <li key={l.id}>
                <a
                  href={l.id === "home" ? "/" : `#${l.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    go(l.id);
                  }}
                  aria-current={on ? "true" : undefined}
                  className={cn(
                    "group relative block py-1 text-[16px] leading-[19px] transition-colors",
                    on ? "font-semibold text-[#22150e]" : "font-medium text-[#6b5545] hover:text-[#22150e]",
                  )}
                >
                  {l.label}
                  <span
                    aria-hidden
                    className={cn(
                      "absolute -bottom-1.5 left-1/2 h-[3px] w-5 -translate-x-1/2 rounded-full bg-[#f5b829] transition-[scale,opacity] duration-300",
                      on ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0 group-hover:scale-x-50 group-hover:opacity-60",
                    )}
                  />
                </a>
              </li>
            );
          })}
        </ul>
        <div className="flex items-center gap-2 lg:ml-auto">
          <Link href="/sign-in" className="rounded-[22px] px-4 py-3 text-[15px] leading-[18px] font-semibold text-[#22150e] hover:bg-[#fbf3e6] lg:px-5">
            Log in
          </Link>
          <StartLink
            href="/sign-up"
            className="fx-shine hidden rounded-[22px] bg-[#22150e] px-[22px] py-3 text-[15px] leading-[18px] font-semibold text-[#fff7e8] hover:bg-[#3a2619] hover:shadow-[0_8px_18px_rgba(34,21,14,0.3)] sm:block"
          >
            Get started
          </StartLink>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="grid size-11 place-items-center rounded-full hover:bg-[#fbf3e6] lg:hidden"
          >
            <span className="relative block h-3 w-5">
              <span className={cn("absolute left-0 h-0.5 w-5 rounded bg-[#22150e] transition-all duration-300", open ? "top-1.5 rotate-45" : "top-0")} />
              <span className={cn("absolute top-1.5 left-0 h-0.5 w-5 rounded bg-[#22150e] transition-opacity", open && "opacity-0")} />
              <span className={cn("absolute left-0 h-0.5 w-5 rounded bg-[#22150e] transition-all duration-300", open ? "top-1.5 -rotate-45" : "top-3")} />
            </span>
          </button>
        </div>
        {open && (
          <ul className="fx-stagger absolute top-[74px] right-0 left-0 rounded-[24px] border border-[#eadbc4] bg-white/95 p-3 shadow-[0_18px_40px_rgba(115,64,20,0.18)] backdrop-blur lg:hidden">
            {LINKS.map((l) => (
              <li key={l.id}>
                <button
                  type="button"
                  onClick={() => go(l.id)}
                  className={cn(
                    "w-full rounded-2xl px-4 py-3 text-left text-[16px]",
                    active === l.id ? "bg-[#fff0c7] font-semibold text-[#22150e]" : "font-medium text-[#6b5545] hover:bg-[#fbf3e6]",
                  )}
                >
                  {l.label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </nav>
    </div>
  );
}

/** Thin honey bar at the very top that fills as you scroll down the page. */
export function ScrollProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    let raf = 0;
    const on = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setP(max > 0 ? window.scrollY / max : 0);
      });
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px]">
      <div className="h-full origin-left bg-gradient-to-r from-[#f5b829] to-[#e09a0b]" style={{ transform: `scaleX(${p})` }} />
    </div>
  );
}
