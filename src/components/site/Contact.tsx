"use client";

import { useState } from "react";
import { cn } from "@/components/ui/cn";
import { Clay } from "./motion";

// Phone, email and address are placeholders from the design.
const WAYS = [
  { icon: "☎", label: "Call or WhatsApp", value: "+91 98765 43210", sub: "Mon–Sat, 9 AM – 7 PM", href: "tel:+919876543210" },
  { icon: "✉", label: "Email", value: "hello@cafco.in", sub: "For demos, billing and support", href: "mailto:hello@cafco.in" },
  { icon: "⌂", label: "Visit", value: "Kozhikode, Kerala", sub: "By appointment", href: "https://www.google.com/maps/search/?api=1&query=Kozhikode%2C+Kerala" },
];
const MODULES = ["Inventory", "Sales & dues", "Purchases", "Delivery"];
const SHOPS = ["1 to 10 shops", "11 to 30 shops", "31 to 100 shops", "More than 100 shops"];

type Form = { name: string; bakery: string; phone: string; email: string; shops: string; modules: string[]; message: string };
const EMPTY: Form = { name: "", bakery: "", phone: "", email: "", shops: "", modules: ["Sales & dues", "Delivery"], message: "" };

export function Contact() {
  const [f, setF] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [sent, setSent] = useState<Form | null>(null);
  const [driving, setDriving] = useState(false);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setF((x) => ({ ...x, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const err: typeof errors = {};
    if (!f.name.trim()) err.name = "Add your name";
    if (f.phone.replace(/\D/g, "").length < 10) err.phone = "Add a 10-digit phone number";
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) err.email = "Check this email";
    setErrors(err);
    if (Object.keys(err).length) return;
    setDriving(true);
    setSent(f);
  };

  return (
    <section id="contact" className="relative overflow-x-clip px-5 py-24 lg:h-[960px] lg:px-0 lg:py-0">
      <span aria-hidden className="absolute top-[420px] left-[700px] h-[700px] w-[1100px] rounded-full bg-[#ffd9a0]/55 blur-[200px]" />
      <span aria-hidden className="absolute -top-[150px] -left-[100px] h-[600px] w-[900px] rounded-full bg-[#fffdf8]/90 blur-[180px]" />

      <div className="relative grid gap-10 lg:block">
        <div className="lg:absolute lg:top-[90px] lg:left-24 lg:w-[512px]">
          <span data-reveal="left" className="inline-flex h-[35px] items-center gap-2 rounded-[20px] border border-[#ead9be] bg-white/80 pr-4 pl-3 text-[14px] font-semibold text-[#7a4b1e]">
            <span className="size-2 rounded-full bg-[#f5b829]" /> Contact
          </span>
          <h2 data-reveal="left" style={{ "--d": "0.08s" } as React.CSSProperties} className="mt-5 text-[42px] leading-[1.2] font-bold tracking-[-0.034em] text-[#22150e] lg:text-[58px] lg:leading-[70px] lg:tracking-[-2px]">
            Let’s talk <span className="text-[#e09a0b]">bread.</span>
          </h2>
          <p data-reveal="left" style={{ "--d": "0.14s" } as React.CSSProperties} className="mt-5 text-[17px] leading-[27px] text-[#6b5545] lg:whitespace-nowrap">
            Tell us about your bakery and we’ll set up a free demo with your
            <br className="hidden lg:block" /> own products, shops and routes. We usually reply within a day.
          </p>
        </div>

        <ul className="flex flex-col gap-4 lg:absolute lg:top-[340px] lg:left-24 lg:w-[520px]">
          {WAYS.map((w, i) => (
            <li key={w.label} data-reveal="left" style={{ "--d": `${0.1 + i * 0.08}s` } as React.CSSProperties}>
              <a
                href={w.href}
                target={w.href.startsWith("http") ? "_blank" : undefined}
                rel={w.href.startsWith("http") ? "noreferrer" : undefined}
                className="group flex h-24 items-center gap-5 rounded-[20px] border border-[#eadbc4] bg-white/92 px-[22px] shadow-[0_14px_36px_rgba(115,64,20,0.10)] transition-[translate,box-shadow,border-color] duration-300 hover:translate-x-1.5 hover:border-[#f5b829] hover:shadow-[0_20px_40px_rgba(115,64,20,0.16)]"
              >
                <span className="grid size-[52px] shrink-0 place-items-center rounded-[16px] bg-[#fff0c7] text-[22px] font-bold text-[#9a6400] transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110">
                  {w.icon}
                </span>
                <span className="flex-1">
                  <span className="block text-[13px] leading-4 font-semibold text-[#8a7360]">{w.label}</span>
                  <span className="mt-0.5 block text-[20px] leading-6 font-bold tracking-[-0.3px] text-[#22150e]">{w.value}</span>
                  <span className="mt-0.5 block text-[13px] leading-4 text-[#6b5545]">{w.sub}</span>
                </span>
                <span className="fx-arrow text-[20px] font-bold text-[#b7791f]" aria-hidden>→</span>
              </a>
            </li>
          ))}
        </ul>

        <div data-reveal="zoom" style={{ "--d": "0.15s" } as React.CSSProperties} className="lg:absolute lg:top-20 lg:left-[744px] lg:w-[600px]">
          <div className="relative rounded-[28px] border border-[#eadbc4] bg-white/97 p-6 shadow-[0_14px_36px_rgba(115,64,20,0.10)] sm:p-10 lg:h-[740px] lg:pt-9">
            {sent ? (
              <Thanks sent={sent} onAgain={() => { setSent(null); setF(EMPTY); setDriving(false); }} />
            ) : (
              <form noValidate onSubmit={submit} className="flex flex-col">
                <h3 className="text-[26px] leading-[31px] font-bold tracking-[-0.6px] text-[#22150e]">Book a free demo</h3>
                <p className="mt-[5px] text-[15px] leading-[18px] text-[#6b5545]">Takes 1 minute. We’ll call you back.</p>
                <div className="mt-[26px] grid gap-x-5 gap-y-[18px] sm:grid-cols-2">
                  <Field label="Your name" error={errors.name}>
                    <input value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="Anvar K" autoComplete="name" className={inputCls(errors.name)} />
                  </Field>
                  <Field label="Bakery name">
                    <input value={f.bakery} onChange={(e) => set("bakery", e.target.value)} placeholder="Golden Crust Bakers" autoComplete="organization" className={inputCls()} />
                  </Field>
                  <Field label="Phone" error={errors.phone}>
                    <input value={f.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+91" inputMode="tel" autoComplete="tel" className={inputCls(errors.phone)} />
                  </Field>
                  <Field label="Email" error={errors.email}>
                    <input value={f.email} onChange={(e) => set("email", e.target.value)} placeholder="you@bakery.com" type="email" autoComplete="email" className={inputCls(errors.email)} />
                  </Field>
                </div>
                <Field label="How many shops do you supply?" className="mt-[18px]">
                  <span className="relative block">
                    <select value={f.shops} onChange={(e) => set("shops", e.target.value)} className={cn(inputCls(), "appearance-none pr-10", !f.shops && "text-[#a8957f]")}>
                      <option value="">Choose one</option>
                      {SHOPS.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                    <span aria-hidden className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-[18px] font-bold text-[#8a7360]">⌄</span>
                  </span>
                </Field>
                <fieldset className="mt-[18px]">
                  <legend className="text-[13px] leading-4 font-semibold text-[#22150e]">What do you want to manage first?</legend>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {MODULES.map((m) => {
                      const on = f.modules.includes(m);
                      return (
                        <button
                          key={m}
                          type="button"
                          aria-pressed={on}
                          onClick={() => set("modules", on ? f.modules.filter((x) => x !== m) : [...f.modules, m])}
                          className={cn(
                            "flex h-[37px] items-center gap-1.5 rounded-[18px] border px-3.5 text-[14px] font-semibold",
                            on ? "border-[#22150e] bg-[#22150e] text-[#fff7e8]" : "border-[#e9dac3] bg-[#fbf6ee] text-[#6b5545] hover:border-[#22150e]",
                          )}
                        >
                          {on && <span className="fx-spin-in text-[#f5b829]">✓</span>}
                          {m}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
                <Field label="Message (optional)" className="mt-[22px]">
                  <textarea value={f.message} onChange={(e) => set("message", e.target.value)} placeholder="Tell us about your bakery…" rows={3} className={cn(inputCls(), "h-[110px] resize-none py-3.5")} />
                </Field>
                <button
                  type="submit"
                  className="fx-shine mt-[22px] flex h-14 items-center justify-center gap-2 rounded-[34px] bg-[#fac02e] text-[16px] font-bold text-[#22150e] hover:shadow-[0_12px_26px_rgba(250,192,46,0.4)]"
                >
                  Send message <span className="fx-arrow" aria-hidden>→</span>
                </button>
                <p className="mt-3.5 text-[12px] leading-[15px] text-[#8a7360]">By sending, you agree to be contacted about CAFCO. No spam.</p>
              </form>
            )}
          </div>
        </div>
      </div>

      <Clay name="ticket" w={133} h={106} rot={10} depth={0.25} className="absolute top-[130px] left-[640px] hidden lg:block" />
      <Clay name="croissant" w={182} h={122} rot={-8} depth={0.12} delay={2} className="absolute top-[730px] left-[330px] hidden lg:block" />
      <Clay name="bun" w={90} h={72} depth={0.18} delay={1} className="absolute top-[820px] left-[180px] hidden lg:block" />
      <span className={cn("absolute top-[760px] left-[1220px] hidden lg:block", driving && "fx-drive-off")}>
        <Clay name="van" w={189} h={147} rot={-4} depth={0.1} />
      </span>
    </section>
  );
}

function inputCls(error?: string) {
  return cn(
    "h-[52px] w-full rounded-[14px] border bg-[#fbf6ee] px-4 text-[15px] text-[#22150e] outline-none transition-[border-color,box-shadow,background-color] placeholder:text-[#a8957f] focus:bg-white",
    error ? "border-[#c71f1a] focus:shadow-[0_0_0_3px_rgba(199,31,26,0.12)]" : "border-[#e9dac3] focus:border-[#f5b829] focus:shadow-[0_0_0_3px_rgba(245,184,41,0.2)]",
  );
}

function Field({ label, error, children, className }: { label: string; error?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="flex items-center justify-between text-[13px] leading-4 font-semibold text-[#22150e]">
        {label}
        {error && <span className="font-medium text-[#c71f1a]">{error}</span>}
      </span>
      <span className="mt-1.5 block">{children}</span>
    </label>
  );
}

function Thanks({ sent, onAgain }: { sent: Form; onAgain: () => void }) {
  const first = sent.name.trim().split(/\s+/)[0];
  return (
    <div role="status" className="fx-stagger flex h-full flex-col items-center justify-center py-16 text-center">
      <svg viewBox="0 0 80 80" className="size-24" aria-hidden>
        <circle cx="40" cy="40" r="38" fill="#fff0c7" />
        <circle cx="40" cy="40" r="28" fill="#f5b829" />
        <path d="M27 41 l9 9 l17 -19" fill="none" stroke="#22150e" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="30" className="fx-check" />
      </svg>
      <h3 className="mt-6 text-[30px] leading-9 font-bold tracking-[-0.8px] text-[#22150e]">Thanks, {first}!</h3>
      <p className="mt-3 max-w-[400px] text-[16px] leading-[25px] text-[#6b5545]">
        Your demo request is on its way. We’ll call you on <b className="text-[#22150e]">{sent.phone}</b> within a day
        {sent.modules.length ? <> to show you {sent.modules.join(", ").toLowerCase()}.</> : "."}
      </p>
      <button type="button" onClick={onAgain} className="mt-8 rounded-[34px] border border-[#e6d3b6] px-6 py-3 text-[15px] font-bold text-[#22150e] hover:border-[#22150e]">
        Send another request
      </button>
    </div>
  );
}
