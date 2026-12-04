"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BackLink, Heading, OnboardingShell, PrimaryButton, StepPills } from "@/components/onboarding/kit";
import { Notice } from "@/components/onboarding/Notice";
import { useGuard } from "@/components/onboarding/useGuard";
import { cn } from "@/components/ui/cn";
import { useOnboarding } from "@/lib/onboarding/store";

const LEN = 6;

export default function VerifyPage() {
  const ready = useGuard("account");
  const router = useRouter();
  const { state, update } = useOnboarding();
  const [digits, setDigits] = useState<string[]>(Array(LEN).fill(""));
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(30);
  const [loading, setLoading] = useState(false);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  if (!ready) return null;
  const acc = state.account!;
  const isEmail = acc.contact.includes("@");
  const target = isEmail ? acc.contact : `+91 ${acc.contact.slice(0, 5)} ${acc.contact.slice(5)}`;

  function fill(from: number, text: string) {
    const clean = text.replace(/\D/g, "").slice(0, LEN - from);
    if (!clean) return;
    setDigits((d) => {
      const next = [...d];
      clean.split("").forEach((c, i) => (next[from + i] = c));
      return next;
    });
    setError(null);
    refs.current[Math.min(from + clean.length, LEN - 1)]?.focus();
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (digits.some((d) => !d)) return setError("Enter all 6 digits of the code.");
    setLoading(true);
    await new Promise((r) => setTimeout(r, 450));
    update({ account: { ...acc, verified: true } });
    router.push("/onboarding/business");
  }

  return (
    <OnboardingShell
      scene={{
        mode: "empty",
        reservedFor: acc.name,
        caption: { title: "Making it official.", text: "A quick check so invoices and invites reach the right person." },
      }}
      topRight={<BackLink href="/sign-up" />}
    >
      <StepPills current={0} />
      <Heading
        before="Check your"
        accent={isEmail ? "email." : "phone."}
        sub={`We sent a 6-digit code to ${target}. It expires in 10 minutes.`}
      />
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <Notice>Demo mode: any 6 digits will work until SMS is connected.</Notice>
        <fieldset>
          <legend className="mb-2 text-xs font-medium text-espresso-2">Verification code</legend>
          <div className="flex gap-2">
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                inputMode="numeric"
                autoComplete={i === 0 ? "one-time-code" : "off"}
                aria-label={`Digit ${i + 1}`}
                value={d}
                onChange={(e) => {
                  const v = e.target.value.replace(/\D/g, "");
                  if (v.length > 1) return fill(i, v);
                  setDigits((ds) => ds.map((x, j) => (j === i ? v : x)));
                  setError(null);
                  if (v) refs.current[i + 1]?.focus();
                }}
                onKeyDown={(e) => {
                  if (e.key === "Backspace" && !digits[i]) refs.current[i - 1]?.focus();
                }}
                onPaste={(e) => {
                  e.preventDefault();
                  fill(i, e.clipboardData.getData("text"));
                }}
                className={cn(
                  "h-16 w-full min-w-0 rounded-xl border bg-field text-center text-2xl font-semibold outline-none focus:border-brand focus:bg-white focus:ring-3 focus:ring-brand/25",
                  error && !d ? "border-danger" : "border-transparent",
                )}
              />
            ))}
          </div>
          {error && (
            <p role="alert" className="mt-2 text-xs text-danger">
              {error}
            </p>
          )}
          <div className="mt-3 flex items-center justify-between text-xs">
            {seconds > 0 ? (
              <span className="text-cocoa">Didn’t get it? Resend in 0:{String(seconds).padStart(2, "0")}</span>
            ) : (
              <button
                type="button"
                className="font-semibold text-link hover:underline"
                onClick={() => {
                  setSeconds(30);
                  setInfo("We sent a new code.");
                }}
              >
                Resend code
              </button>
            )}
            <button
              type="button"
              className="font-semibold text-link hover:underline"
              onClick={() => setInfo("Email codes arrive with the CAFCO backend. For now, any 6 digits work.")}
            >
              Use email instead
            </button>
          </div>
        </fieldset>
        {info && <Notice tone="success">{info}</Notice>}
        <PrimaryButton loading={loading}>Verify and continue</PrimaryButton>
      </form>
    </OnboardingShell>
  );
}
