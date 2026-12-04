import Link from "next/link";
import { FitViewport } from "@/components/ui/FitViewport";
import { DemoButton } from "@/components/landing/DemoButton";
import { Logo } from "@/components/onboarding/Logo";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/sign-up", label: "Products" },
  { href: "/sign-up", label: "Pricing" },
  { href: "/sign-up", label: "About" },
  { href: "mailto:hello@cafco.app", label: "Contact" },
];

export default function Home() {
  return (
    <FitViewport width={1440} height={1024} className="bg-[#f7efe2]">
    <div className="bg-[#f7efe2] text-espresso lg:h-full">
      {/* ───── Hero: full-bleed clay video, text static on top ───── */}
      <section id="home" className="relative isolate flex min-h-dvh flex-col overflow-hidden lg:h-full lg:min-h-0">
        <video
          className="absolute inset-0 -z-10 h-full w-full object-cover object-bottom"
          src="/hero/cafco-hero-v3.mp4"
          poster="/hero/cafco-hero-v3-poster.jpg"
          autoPlay
          muted
          loop
          playsInline
          aria-hidden
        />
        <header className="px-4 pt-5 sm:px-8 lg:px-[70px] lg:pt-6">
          <nav className="mx-auto flex h-16 max-w-[1300px] items-center justify-between rounded-full border border-white/70 bg-white/75 pr-2 pl-6 shadow-[0_10px_30px_rgba(120,80,30,0.08)] backdrop-blur">
            <Logo size="sm" />
            <ul className="hidden items-center gap-9 text-[15px] text-[#6b5545] md:flex">
              {NAV.map((n, i) => (
                <li key={n.label}>
                  <a href={n.href} className={i === 0 ? "font-semibold text-espresso" : "hover:text-espresso"}>
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="flex items-center gap-2 sm:gap-5">
              <Link href="/sign-in" className="px-2 text-[15px] font-semibold">
                Log in
              </Link>
              <Link href="/sign-up" className="rounded-full bg-espresso px-5 py-3 text-[15px] font-semibold text-white hover:bg-[#3b2619]">
                Get started
              </Link>
            </div>
          </nav>
        </header>

        <div className="mx-auto flex max-w-3xl flex-col items-center px-5 pt-10 text-center sm:pt-9">
          <span className="flex items-center gap-2 rounded-full border border-[#ecd9b4] bg-white/80 px-4 py-2 text-sm font-semibold text-[#6b4a1f]">
            <span className="size-2 rounded-full bg-brand" /> Wholesale software for bakeries
          </span>
          <h1 className="mt-6 text-[clamp(44px,6.6vw,76px)] leading-[1.05] font-bold tracking-[-0.034em]">
            Manage Your Bakery
            <br />
            Business <span className="text-[#e3a21a]">Smarter.</span>
          </h1>
          <p className="mt-5 max-w-[620px] text-[clamp(16px,1.6vw,22px)] leading-[1.25] text-[#6b5545]">
            Track inventory, monitor sales, manage purchases and organize deliveries, all in one powerful platform.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-[19px]">
            <Link
              href="/sign-up"
              className="flex h-[54px] w-[186px] items-center justify-center gap-1.5 rounded-[34px] bg-brand text-base font-extrabold text-[#11110d] shadow-[0_12px_24px_rgba(227,162,26,0.28)] hover:brightness-95"
            >
              Get Started <span aria-hidden>→</span>
            </Link>
            <DemoButton className="flex h-[54px] items-center rounded-[28px] border border-[#e2cfa8] bg-white/40 px-6 text-[15px] font-semibold text-espresso backdrop-blur-[10px] hover:bg-white/70">
              Explore Features
            </DemoButton>
          </div>
          <p className="mt-6 text-sm text-[#7a6555]">
            Free 14-day trial · No card needed ·{" "}
            <DemoButton className="font-semibold text-link underline-offset-2 hover:underline">Try the live demo →</DemoButton>
          </p>
        </div>
      </section>

    </div>
    </FitViewport>
  );
}
