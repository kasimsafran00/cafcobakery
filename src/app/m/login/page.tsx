"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/onboarding/Logo";
import { useMobile } from "@/components/mobile/store";
import { Icon } from "@/components/mobile/ui";
import { cn } from "@/components/ui/cn";
import { EveningScene, ShopArt } from "@/components/mobile/scene";

/** Mobile login (demo: any phone/email + password opens the owner app). */
export default function MobileLogin() {
  const router = useRouter();
  const { toast } = useMobile();
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [keep, setKeep] = useState(true);
  const [busy, setBusy] = useState<null | "login" | "google" | "demo">(null);
  // The splash flies its logo here; skip the badge pop for that hand-off, then clear the flag.
  useEffect(() => {
    const t = setTimeout(() => delete document.documentElement.dataset.fromSplash, 800);
    return () => clearTimeout(t);
  }, []);
  const ok = id.trim().length >= 5 && pw.length >= 4;
  const go = (k: "login" | "google" | "demo") => {
    setBusy(k);
    setTimeout(() => router.replace("/m"), 650);
  };
  const input = "flex items-center gap-2.5 rounded-[16px] border border-transparent bg-[#F5F3EF] px-4 py-3.5 transition-[border-color,box-shadow] focus-within:border-[#FAC02E] focus-within:bg-white focus-within:shadow-[0_0_0_1px_#FAC02E]";
  return (
    <main className="relative min-h-dvh overflow-hidden pb-3 md:min-h-[912px]">
      <EveningScene ground={300} moon="right-[150px] top-[84px] size-11">
        <ShopArt name="Sunrise Wholesale" width={190} className="!left-auto right-[-6px] !translate-x-0" />
      </EveningScene>
      <div className="relative h-[300px] px-5 pt-[max(70px,calc(env(safe-area-inset-top)+40px))]">
        <span className="m-splash-badge relative grid size-24 place-items-center rounded-[30px] bg-white shadow-[0_12px_28px_rgba(0,0,0,0.3)]"><Logo size={0.62} /></span>
      </div>
      <div className="m-in relative mx-3 rounded-[40px] bg-white px-3 pt-8 pb-4">
        <h1 className="text-center text-[28px] font-bold tracking-[-0.02em] text-[#171A1F]">Welcome back</h1>
        <p className="mt-1 text-center text-[14px] text-[#6B6F76]">Log in to see today&apos;s sales, stock and dues.</p>
      <form className="space-y-3.5 px-3 pt-6" onSubmit={(e) => { e.preventDefault(); if (ok) go("login"); }}>
        <label className="block space-y-1.5">
          <span className="text-[12.5px] font-semibold text-[#4A4E57]">Phone or email</span>
          <span className={input}>
            <Icon name="phone" size={18} className="text-[#4A4E57]" />
            <input value={id} onChange={(e) => setId(e.target.value)} placeholder="+91 98470 12001" autoComplete="username" inputMode="email"
              className="w-full bg-transparent text-[15px] font-semibold text-[#171A1F] outline-none placeholder:text-[#8A8E96]" />
          </span>
        </label>
        <label className="block space-y-1.5">
          <span className="text-[12.5px] font-semibold text-[#4A4E57]">Password</span>
          <span className={input}>
            <Icon name="lock" size={18} className="text-[#4A4E57]" />
            <input value={pw} onChange={(e) => setPw(e.target.value)} type={show ? "text" : "password"} placeholder="Your password" autoComplete="current-password"
              className="w-full bg-transparent text-[15px] font-semibold text-[#171A1F] outline-none placeholder:text-[#8A8E96]" />
            <button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)} className="m-press text-[#4A4E57]">
              <Icon name={show ? "eyeOff" : "eye"} size={18} />
            </button>
          </span>
        </label>
        <div className="flex items-center justify-between">
          <button type="button" role="checkbox" aria-checked={keep} onClick={() => setKeep(!keep)} className="m-press flex items-center gap-2 text-[13px] font-semibold">
            <span className={cn("grid size-[22px] place-items-center rounded-[7px] transition-colors", keep ? "bg-[#22252A] text-[#FAC02E]" : "border border-[#CFC8B8] bg-white text-transparent")}><Icon name="check" size={13} stroke={3} /></span>
            Keep me logged in
          </button>
          <button type="button" onClick={() => toast("Reset link sent to your phone")} className="m-press text-[13px] font-bold text-[#9E6105]">Forgot password?</button>
        </div>
        <button type="submit" disabled={!ok || !!busy}
          className="m-press flex w-full items-center justify-center gap-2 rounded-full bg-[#FAC02E] py-4 text-[15px] font-semibold text-[#171A1F] shadow-[0_6px_18px_rgba(222,160,20,0.3)] disabled:opacity-50">
          {busy === "login" ? <span className="m-spin size-[18px] rounded-full border-2 border-[#171A1F] border-t-transparent" /> : <Icon name="login" size={17} stroke={2.2} />}
          Log in
        </button>
        <div className="flex items-center gap-3 text-[12.5px] font-semibold text-[#666A73]"><span className="h-px flex-1 bg-[#E2DDD2]" />or<span className="h-px flex-1 bg-[#E2DDD2]" /></div>
        <button type="button" onClick={() => go("google")} disabled={!!busy}
          className="m-press flex w-full items-center justify-center gap-2 rounded-full border border-[#ECE8E0] bg-white py-4 text-[15px] font-semibold text-[#171A1F]">
          {busy === "google" ? <span className="m-spin size-[18px] rounded-full border-2 border-[#171A1F] border-t-transparent" /> : (
            <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" /><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2c-2 1.5-4.5 2.4-7.2 2.4-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" /><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" /></svg>
          )}
          Continue with Google
        </button>
        <button type="button" onClick={() => go("demo")} disabled={!!busy}
          className="m-press flex w-full items-center justify-center gap-2 rounded-full bg-[#22252A] py-4 text-[15px] font-semibold text-white">
          {busy === "demo" ? <span className="m-spin size-[18px] rounded-full border-2 border-white border-t-transparent" /> : <Icon name="star" size={16} className="text-[#FAC02E]" />}
          Try the demo business
        </button>
        <p className="pt-3 text-center text-[13.5px] font-semibold text-[#4A4E57]">
          New to CAFCO? <button type="button" onClick={() => router.push("/m/start")} className="m-press font-bold text-[#9E6105]">Create account</button>
        </p>
      </form>
      </div>
    </main>
  );
}
