"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/onboarding/Logo";
import { initials } from "@/components/onboarding/BakeryScene";
import { cn } from "@/components/ui/cn";
import { FitViewport } from "@/components/ui/FitViewport";
import { useOnboarding } from "@/lib/onboarding/store";
import { Icon } from "./icons";
import { useProfilePhoto } from "@/lib/profile/photo";
import { ToastProvider } from "./kit";
import { NAV } from "./nav";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { state, hydrated, reset } = useOnboarding();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const photo = useProfilePhoto();
  const signedIn = !!state.account;

  useEffect(() => {
    if (hydrated && !signedIn) router.replace("/sign-in");
  }, [hydrated, signedIn, router]);
  useEffect(() => setOpen(false), [pathname]);

  if (!hydrated || !signedIn) return null;
  const name = state.account!.name;

  const signOut = () => {
    reset();
    router.push("/");
  };

  // Sidebar as in the final dashboard design (Figma 1048:4946).
  const sidebar = (
    <aside className="flex h-full w-[247px] flex-col bg-[#22252a] pb-[23px]">
      <Link href="/dashboard" className="mt-[34px] ml-[31px] self-start">
        <Logo size={0.777} tone="light" />
      </Link>
      <nav className="relative mt-[53px] ml-4 w-[206px]" aria-label="Main">
        <span className="absolute top-[30px] bottom-[18px] left-[41px] w-px rounded-[1px] bg-[#35383b]" aria-hidden />
        <ul className="relative flex flex-col gap-10">
          {NAV.map((n) => {
            const active = pathname === n.href || pathname.startsWith(n.href + "/");
            return (
              <li key={n.href}>
                {active ? (
                  <Link
                    href={n.href}
                    aria-current="page"
                    className="fx-nav-in flex h-[52px] items-center gap-[13px] rounded-[16px] bg-[#fac02e] pl-3 drop-shadow-[0px_5px_7px_rgba(250,191,46,0.22)]"
                  >
                    <span className="fx-spin-in grid size-8 place-items-center rounded-[16px] border border-[#d6a21a] bg-[#fff1b8]">
                      <NavIcon icon={n.icon} active />
                    </span>
                    <span className="text-[16px] font-bold text-black">{n.label}</span>
                  </Link>
                ) : (
                  <Link
                    href={n.href}
                    className="group flex h-5 items-center gap-[21px] px-[17px] text-[16px] leading-[19.5px] font-medium text-white transition-[translate] duration-300 hover:translate-x-1"
                  >
                    <NavIcon icon={n.icon} />
                    <span className="transition-colors group-hover:text-[#fac02e]">{n.label}</span>
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="relative mx-[19px] mt-auto">
        <div className="h-1 rounded-[2px] bg-[#fac02e]" />
        <div
          className={cn(
            "-mt-[3px] h-[116px] rounded-[18px] border bg-white pt-6 pr-3 pb-[22px] pl-[14px]",
            pathname.startsWith("/profile") ? "border-2 border-[#fac02e]" : "border-[#e8ebed]",
          )}
        >
          <Link href="/profile" className="group flex items-start gap-2.5" aria-current={pathname.startsWith("/profile") ? "page" : undefined}>
            <span className="grid size-[42px] shrink-0 place-items-center overflow-hidden rounded-[21px] border-2 border-[#ffe58b] bg-[#fac02e] text-[14px] font-bold text-[#252629] transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-110">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {photo ? <img src={photo} alt="" className="size-full object-cover" /> : initials(name)}
            </span>
            <span className="flex min-w-0 flex-col gap-[5px] text-[#1a1c21]">
              <span className="truncate text-[15px] font-bold group-hover:underline">{name}</span>
              <span className="text-[13px] font-medium">Manager</span>
            </span>
          </Link>
          <div className="mt-[17px] flex items-center justify-between text-[11px] font-medium">
            <span className="flex items-center gap-1 whitespace-pre text-[#006836]"><span className="relative flex size-1.5"><span className="absolute inline-flex size-full animate-ping rounded-full bg-[#1f9d55] opacity-60 motion-reduce:animate-none" /><span className="relative inline-flex size-1.5 rounded-full bg-[#1f9d55]" /></span> Online</span>
            <span className="flex items-center gap-2.5">
              <Link href="/settings" className="flex items-center gap-1 text-[#6b707a] hover:text-[#1a1c21] hover:underline">
                <Icon name="settings" className="size-3.5" />
                Settings
              </Link>
              <button type="button" onClick={signOut} className="text-[#6b707a] hover:text-[#1a1c21] hover:underline">
                Sign out
              </button>
            </span>
          </div>
        </div>
      </div>
    </aside>
  );

  return (
    <FitViewport width={1440} height={1024} className="bg-[#22252a]">
    <div className="fx-scope min-h-dvh bg-[#22252a] lg:flex lg:h-full lg:min-h-0">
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
          <div className="relative h-full w-[247px] overflow-y-auto">{sidebar}</div>
        </div>
      )}

      <main className="min-h-dvh min-w-0 flex-1 bg-[#22252a] lg:h-full lg:min-h-0 lg:overflow-y-auto">
        <ToastProvider>{children}</ToastProvider>
      </main>
    </div>
    </FitViewport>
  );
}

/** Nav icons exported from the design: Overview is drawn dark, the rest white. */
function NavIcon({ icon, active = false }: { icon: string; active?: boolean }) {
  const invert = active !== (icon === "overview");
  return <Image src={`/dashboard/nav/${icon}.svg`} alt="" width={20} height={20} className={cn("size-5", invert && "invert")} />;
}
