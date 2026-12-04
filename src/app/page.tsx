import Link from "next/link";
import { DemoButton } from "@/components/landing/DemoButton";
import { Logo } from "@/components/onboarding/Logo";

const NAV = [
  { href: "#home", label: "Home" },
  { href: "#products", label: "Products" },
  { href: "#pricing", label: "Pricing" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" },
];

const MODULES = [
  { title: "Inventory", text: "Live stock for flour to finished loaves, with reorder alerts before you run out.", icon: "M12 3l8 4v10l-8 4-8-4V7zM4 7l8 4 8-4M12 11v10" },
  { title: "Sales & bills", text: "GST bills in seconds. Credit, cash and UPI on the same screen.", icon: "M7 3h10v18l-2-1.5L13 21l-2-1.5L9 21l-2-1.5zM10 8h4M10 12h4" },
  { title: "Dues & collections", text: "Know who owes what, and send a polite WhatsApp reminder in one tap.", icon: "M3 7h18v10H3zM16 12h2M3 10h18" },
  { title: "Purchases", text: "Raise purchase orders to your suppliers from the reorder list.", icon: "M4 5h2l2 10h10l2-7H7M9 20a1 1 0 100-2 1 1 0 000 2zM17 20a1 1 0 100-2 1 1 0 000 2z" },
  { title: "Deliveries", text: "Plan routes, assign drivers and get proof of delivery from the app.", icon: "M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z" },
  { title: "Reports", text: "Daily sales, margins and top customers, ready before your morning tea.", icon: "M4 20V10M10 20V4M16 20v-7M22 20H2" },
];

const STEPS = [
  { n: "01", title: "Create your account", text: "Your owner login, checked with a code on your phone." },
  { n: "02", title: "Name your bakery", text: "It goes on every invoice and delivery slip." },
  { n: "03", title: "Stock your shelves", text: "Upload a spreadsheet or start from our sample list." },
  { n: "04", title: "Bring in your crew", text: "Sales, billing and drivers each get the right access." },
];

export default function Home() {
  return (
    <div className="bg-[#f7efe2] text-espresso">
      {/* ───── Hero: full-bleed clay video, text static on top ───── */}
      <section id="home" className="relative isolate flex min-h-[max(100dvh,760px)] flex-col overflow-hidden">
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
                <li key={n.href}>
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
            <a
              href="#products"
              className="flex h-[54px] items-center rounded-[28px] border border-[#e2cfa8] bg-white/40 px-6 text-[15px] font-semibold text-espresso backdrop-blur-[10px] hover:bg-white/70"
            >
              Explore Features
            </a>
          </div>
          <p className="mt-6 text-sm text-[#7a6555]">
            Free 14-day trial · No card needed ·{" "}
            <DemoButton className="font-semibold text-link underline-offset-2 hover:underline">Try the live demo →</DemoButton>
          </p>
        </div>
      </section>

      {/* ───── Modules ───── */}
      <section id="products" className="mx-auto max-w-[1200px] px-5 py-24 sm:px-8">
        <p className="text-sm font-semibold tracking-widest text-[#b07a1a] uppercase">Everything in one place</p>
        <h2 className="h-display mt-3 max-w-2xl text-[clamp(32px,4vw,52px)] leading-[1.05]">From the oven to the last delivery.</h2>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((m) => (
            <div key={m.title} className="rounded-3xl border border-[#efdfc4] bg-[#fffaf1] p-7">
              <span className="grid size-12 place-items-center rounded-2xl bg-brand">
                <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
                  <path d={m.icon} />
                </svg>
              </span>
              <h3 className="mt-6 text-xl font-bold">{m.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-[#6b5545]">{m.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ───── How it works ───── */}
      <section id="about" className="bg-espresso py-24 text-[#fbefd9]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
          <p className="text-sm font-semibold tracking-widest text-brand uppercase">Set up in 10 minutes</p>
          <h2 className="h-display mt-3 max-w-2xl text-[clamp(32px,4vw,52px)] leading-[1.05] text-white">
            Watch your bakery build itself as you go.
          </h2>
          <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s) => (
              <li key={s.n} className="rounded-3xl border border-white/10 bg-white/5 p-6">
                <span className="text-sm font-bold text-brand">{s.n}</span>
                <h3 className="mt-4 text-lg font-bold text-white">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#e5d4bd]">{s.text}</p>
              </li>
            ))}
          </ol>
          <Link href="/sign-up" className="mt-10 inline-flex h-14 items-center gap-3 rounded-full bg-brand px-7 font-semibold text-espresso hover:brightness-95">
            Start building yours →
          </Link>
        </div>
      </section>

      {/* ───── Pricing ───── */}
      <section id="pricing" className="mx-auto max-w-[1200px] px-5 py-24 sm:px-8">
        <div className="grid items-center gap-10 rounded-[36px] bg-brand p-8 sm:p-14 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <h2 className="h-display text-[clamp(30px,3.6vw,48px)] leading-[1.05]">One simple plan for your whole bakery.</h2>
            <p className="mt-4 max-w-lg text-[17px] text-[#4a3426]">
              Unlimited bills, products and customers. Add your team and drivers at no extra cost per seat.
            </p>
          </div>
          <div className="rounded-3xl bg-[#fffaf1] p-8">
            <p className="text-sm font-semibold text-[#6b5545]">Starts at</p>
            <p className="h-display mt-1 text-5xl">
              ₹1,499<span className="text-lg font-semibold text-[#6b5545]"> / month</span>
            </p>
            <p className="mt-2 text-sm text-[#6b5545]">14 days free. No card needed.</p>
            <Link href="/sign-up" className="mt-6 flex h-12 items-center justify-center rounded-full bg-espresso font-semibold text-white hover:bg-[#3b2619]">
              Start free trial
            </Link>
          </div>
        </div>
      </section>

      {/* ───── Footer ───── */}
      <footer id="contact" className="border-t border-[#ead9bb]">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <Logo size="sm" />
          <p className="text-sm text-[#6b5545]">Made for bakery wholesalers in Kerala and beyond · hello@cafco.app</p>
          <p className="text-sm text-[#6b5545]">© 2026 CAFCO</p>
        </div>
      </footer>
    </div>
  );
}
