"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/mobile/ui";
import { StepShell, inputBox, inputText, useOnboard } from "@/components/mobile/onboard";

/** Step 1: name + mobile number (code sent next). */
export default function Account() {
  const router = useRouter();
  const { data, save, ready } = useOnboard();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  useEffect(() => { if (ready) { setName(data.name); setPhone(data.phone); } }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  const digits = phone.replace(/\D/g, "");
  const ok = name.trim().length >= 2 && digits.length === 10;
  const fmt = (v: string) => { const d = v.replace(/\D/g, "").slice(0, 10); return d.length > 5 ? `${d.slice(0, 5)} ${d.slice(5)}` : d; };
  const next = () => { save({ name: name.trim(), phone: digits }); router.push("/m/start/code"); };

  return (
    <StepShell step={1} back="/m/start" title={<>Hi! Who&apos;s running<br />the bakery?</>} sub="We'll text a 6-digit code to your mobile to keep your bakery safe."
      cta="Send code" disabled={!ok} onNext={next}
      aside={<p className="mb-3 text-center text-[11.5px] font-semibold text-[#666A73]">By continuing you agree to CAFCO&apos;s Terms and Privacy Policy.</p>}>
      <form className="space-y-3.5" onSubmit={(e) => { e.preventDefault(); if (ok) next(); }}>
        <label className="block space-y-1.5">
          <span className="text-[12.5px] font-semibold text-[#4A4E57]">Your name</span>
          <span className={inputBox}>
            <Icon name="users" size={18} className="text-[#4A4E57]" />
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Anil Kumar" autoComplete="name" className={inputText} />
          </span>
        </label>
        <label className="block space-y-1.5">
          <span className="text-[12.5px] font-semibold text-[#4A4E57]">Mobile number</span>
          <span className={inputBox}>
            <span className="flex shrink-0 items-center gap-1.5 border-r border-[#ECE8E0] pr-3 text-[15px] font-semibold whitespace-nowrap">🇮🇳 +91</span>
            <input value={fmt(phone)} onChange={(e) => setPhone(e.target.value)} placeholder="98470 12001" inputMode="numeric" autoComplete="tel-national" className={inputText} />
            {digits.length === 10 && <Icon name="check" size={18} stroke={2.6} className="m-pop text-[#1A8547]" />}
          </span>
        </label>
        <button type="submit" hidden />
      </form>
      <div className="flex items-center gap-3 text-[12.5px] font-semibold text-[#666A73]"><span className="h-px flex-1 bg-[#E2DDD2]" />or<span className="h-px flex-1 bg-[#E2DDD2]" /></div>
      <button type="button" onClick={() => { save({ name: name.trim() || "Anil Kumar" }); router.push("/m/start/bakery"); }}
        className="m-press flex w-full items-center justify-center gap-2 rounded-full border border-[#ECE8E0] bg-white py-4 text-[15px] font-semibold text-[#171A1F]">
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" /><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2c-2 1.5-4.5 2.4-7.2 2.4-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" /><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" /></svg>
        Continue with Google
      </button>
    </StepShell>
  );
}
