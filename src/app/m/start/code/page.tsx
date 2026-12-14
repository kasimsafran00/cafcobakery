"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/components/ui/cn";
import { useMobile } from "@/components/mobile/store";
import { StepShell, useOnboard } from "@/components/mobile/onboard";

/** Step 1b: 6-digit code (demo: any 6 digits work). */
export default function Code() {
  const router = useRouter();
  const { toast } = useMobile();
  const { data } = useOnboard();
  const [code, setCode] = useState("");
  const [wait, setWait] = useState(30);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { input.current?.focus(); }, []);
  useEffect(() => { if (wait <= 0) return; const t = setTimeout(() => setWait(wait - 1), 1000); return () => clearTimeout(t); }, [wait]);
  const ok = code.length === 6;
  const next = () => router.push("/m/start/bakery");
  useEffect(() => { if (ok) { const t = setTimeout(next, 450); return () => clearTimeout(t); } }, [ok]); // eslint-disable-line react-hooks/exhaustive-deps
  const phone = data.phone ? `+91 ${data.phone.slice(0, 5)} ${data.phone.slice(5)}` : "your mobile";

  return (
    <StepShell step={1} back="/m/start/account" title="Enter the code" sub={`We sent a 6-digit code to ${phone}.`} cta="Verify" disabled={!ok} onNext={next}>
      <label className="relative block" onClick={() => input.current?.focus()}>
        <span className="sr-only">6-digit code</span>
        <input ref={input} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          inputMode="numeric" autoComplete="one-time-code" maxLength={6} className="absolute inset-0 opacity-0" />
        <span aria-hidden className="grid grid-cols-6 gap-2">
          {Array.from({ length: 6 }).map((_, n) => {
            const active = n === Math.min(code.length, 5) && !ok;
            return (
              <span key={n} className={cn("grid h-[60px] place-items-center rounded-[16px] border bg-white text-[24px] font-bold transition-[border-color,box-shadow]",
                ok ? "border-[#1A8547] text-[#1A8547]" : active ? "border-[#FAC02E] shadow-[0_0_0_1px_#FAC02E]" : "border-[#ECE8E0]")}>
                {code[n] ? <span className="m-pop">{code[n]}</span> : active ? <span className="m-caret h-6 w-[2px] rounded bg-[#171A1F]" /> : ""}
              </span>
            );
          })}
        </span>
      </label>
      <p className="text-[13.5px] font-semibold text-[#4A4E57]">
        Didn&apos;t get it?{" "}
        {wait > 0 ? <span className="tabular-nums">Resend in 0:{String(wait).padStart(2, "0")}</span> : (
          <button type="button" onClick={() => { setWait(30); toast("New code sent"); }} className="m-press font-bold text-[#9E6105]">Resend code</button>
        )}
      </p>
      <div className="flex items-center gap-3 rounded-[20px] bg-[#FFF6DC] p-3.5 text-[12.5px] font-semibold text-[#4F3F12]">
        <span className="text-[18px]">💡</span>Demo: type any 6 digits to continue.
      </div>
    </StepShell>
  );
}
