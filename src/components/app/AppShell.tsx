"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/onboarding/Logo";
import { initials } from "@/components/onboarding/BakeryScene";
import { cn } from "@/components/ui/cn";
import { FitViewport } from "@/components/ui/FitViewport";
import { useOnboarding } from "@/lib/onboarding/store";
import { Icon } from "./icons";
import { NAV } from "./nav";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { state, hydrated, reset } = useOnboarding();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const signedIn = !!state.account;

  useEffect(() => {
    if (hydrated && !signedIn) router.replace("/sign-in");
  }, [hydrated, signedIn, router]);
  useEffect(() => setOpen(false), [pathname]);

  if (!hydrated || !signedIn) return null;
  const name = state.account!.name;

  const sidebar = (
    <aside className="flex h-full w-[238px] flex-col bg-sidebar px-4 pt-[34px] pb-6 text-[#d9dadc]">
      <Link href="/dashboard" className="pl-[15px]">
        <Logo size="sm" tone="light" />
      </Link>
      <nav className="relative mt-[50px]" aria-label="Main">
        <span className="absolute top-[30px] bottom-2 left-[41px] w-px bg-white/10" aria-hidden />
        <ul className="flex flex-col gap-2">
          {NAV.map((n) => {
            const active = pathname === n.href;
            return (
              <li key={n.href}>
                <Link
                  href={n.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex h-[52px] items-center gap-[13px] rounded-[14px] px-3 text-[15px] transition",
                    active
                      ? "bg-brand font-semibold text-ink shadow-[0_8px_20px_rgba(250,192,46,0.28)]"
                      : "hover:bg-white/5 hover:text-white",
                  )}
                >
                  <span className={cn("grid size-8 place-items-center rounded-full", active ? "bg-[#fff3cf]" : "bg-sidebar")}>
                    <Icon name={n.icon} className={cn("size-[19px]", active ? "text-ink" : "text-[#8d9096]")} />
                  </span>
                  {n.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="mt-auto overflow-hidden rounded-[14px] border border-white/10 bg-[#26292d]">
        <div className="h-1 bg-brand" />
        <div className="px-3.5 pt-5 pb-3.5">
          <div className="flex items-center gap-2.5">
            <span className="grid size-[42px] place-items-center rounded-full border-2 border-[#1d1f22] bg-brand text-sm font-bold text-ink">
              {initials(name)}
            </span>
            <span>
              <span className="block text-sm font-semibold text-white">{name}</span>
              <span className="block text-[11px] text-[#a9abb0]">Shop owner</span>
            </span>
          </div>
          <div className="mt-4 flex items-center justify-between text-[9px] tracking-wider text-[#7d8086]">
            <span>OWNER • ONLINE</span>
            <button
              type="button"
              className="text-[10px] tracking-normal text-[#a9abb0] hover:text-white"
              onClick={() => {
                reset();
                router.push("/");
              }}
            >
              Sign out
            </button>
          </div>
        </div>
      </div>
    </aside>
  );

  return (
    <FitViewport width={1440} height={1080} className="bg-sidebar">
    <div className="min-h-dvh bg-sidebar lg:flex lg:h-full lg:min-h-0">
      <div className="sticky top-0 hidden h-dvh shrink-0 lg:block lg:h-full">{sidebar}</div>

      {/* Phone / tablet top bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between bg-sidebar px-4 py-2 lg:hidden">
        <Logo size="sm" tone="light" />
        <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" className="grid size-10 place-items-center text-white">
          <Icon name="menu" className="size-6" />
        </button>
      </div>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="relative h-full w-[238px] overflow-y-auto">{sidebar}</div>
        </div>
      )}

      <main className="min-h-dvh min-w-0 flex-1 bg-canvas lg:h-full lg:min-h-0 lg:overflow-y-auto lg:rounded-l-[28px]">{children}</main>
    </div>
    </FitViewport>
  );
}
