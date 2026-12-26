"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/onboarding/Logo";
import { cn } from "@/components/ui/cn";
import { FitViewport } from "@/components/ui/FitViewport";
import { useOnboarding } from "@/lib/onboarding/store";
import { Icon } from "./icons";
import { Me } from "./me";
import { ToastProvider } from "./kit";
import { NAV } from "./nav";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { state, hydrated } = useOnboarding();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const signedIn = !!state.account;

  useEffect(() => {
    if (hydrated && !signedIn) router.replace("/sign-in");
  }, [hydrated, signedIn, router]);
  useEffect(() => setOpen(false), [pathname]);

  if (!hydrated || !signedIn) return null;

  const sidebar = (
    <aside className="ui-scroll flex h-full w-[212px] flex-col gap-4 bg-white p-[16px_12px] lg:rounded-[20px] lg:shadow-[0_16px_32px_-8px_#3d2b0f1c,0_2px_4px_#3d2b0f0d]">
      <Link href="/dashboard" className="ml-2 self-start" aria-label="CAFCO, go to Overview">
        <Logo size={0.777} />
      </Link>
      <nav aria-label="Main">
        <ul>
          {NAV.map((n) => {
            const active = pathname === n.href || pathname.startsWith(n.href + "/");
            return (
              <li key={n.href}>
                {active ? (
                  <Link href={n.href} aria-current="page" className="fx-nav-in my-1 flex h-[52px] items-center gap-[13px] rounded-[16px] bg-[#fac02e] pl-3 shadow-[0_5px_7px_#fabf2e38]">
                    <span className="fx-spin-in grid size-8 place-items-center rounded-full border border-[#d6a21a] bg-[#fff1b8]">
                      <NavIcon icon={n.icon} />
                    </span>
                    <span className="text-[16px] font-bold">{n.label}</span>
                  </Link>
                ) : (
                  <Link href={n.href} className="group flex h-14 items-center gap-[19px] rounded-[16px] pl-[18px] text-[16px] font-bold text-[#22252a] transition-colors hover:bg-[#fff7df] active:bg-[#f8db8c]">
                    <NavIcon icon={n.icon} />
                    <span className="transition-[translate] duration-300 group-hover:translate-x-1">{n.label}</span>
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="mt-auto flex flex-col gap-4">
        <div className="rounded-[16px] bg-[#fff7df] p-[14px]">
          <p className="text-[14px] font-bold">CAFCO on your phone</p>
          <p className="mt-0.5 mb-2 text-[12px] text-[#5e5026]">See today from anywhere</p>
          <Link href="/m" className="text-[13px] font-semibold underline underline-offset-2">
            Open the app
          </Link>
        </div>
        <Link href="/profile" aria-current={pathname.startsWith("/profile") ? "page" : undefined} className="group flex items-center gap-3 rounded-[14px] px-1.5 py-1 transition-colors hover:bg-[#fff7df]">
          <Me size={38} />
          <span className="min-w-0">
            <span className="block truncate text-[14px] font-bold">{state.account!.name}</span>
            <span className="text-[12px] text-[#62656b]">Manager</span>
          </span>
        </Link>
      </div>
    </aside>
  );

  return (
    <FitViewport width={1440} height={1024} className="bg-[#f3f3f1]">
      <div id="app-root" className="ui-app fx-scope min-h-dvh lg:flex lg:h-full lg:min-h-0">
        <div className="hidden shrink-0 py-8 pl-8 lg:block lg:h-full">{sidebar}</div>

        {/* Phone / tablet top bar */}
        <div className="sticky top-0 z-30 flex items-center justify-between bg-white px-4 py-2 shadow-sm lg:hidden">
          <Logo size="sm" />
          <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" className="grid size-10 place-items-center">
            <Icon name="menu" className="size-6" />
          </button>
        </div>
        {open && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <button type="button" aria-label="Close menu" className="absolute inset-0 bg-[#17181a]/50" onClick={() => setOpen(false)} />
            <div className="relative h-full w-[212px]">{sidebar}</div>
          </div>
        )}

        <main className="min-w-0 flex-1 lg:h-full lg:min-h-0 lg:overflow-y-auto">
          <ToastProvider>{children}</ToastProvider>
        </main>
      </div>
    </FitViewport>
  );
}

/** Nav icons exported from the design; Overview is drawn dark, the rest white. */
function NavIcon({ icon }: { icon: string }) {
  return <Image src={`/dashboard/nav/${icon}.svg`} alt="" width={20} height={20} className={cn("size-5", icon !== "overview" && "invert")} />;
}
