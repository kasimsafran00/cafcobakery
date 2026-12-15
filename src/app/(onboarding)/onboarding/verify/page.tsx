"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BackLink, Heading, OnboardingShell, PrimaryButton, StepPills } from "@/components/onboarding/kit";
import { Notice } from "@/components/onboarding/Notice";
import { useGuard } from "@/components/onboarding/useGuard";
import { cn } from "@/components/ui/cn";
import * as api from "@/lib/onboarding/api";
import { useOnboarding } from "@/lib/onboarding/store";
import { supabase } from "@/lib/supabase";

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

  // Clicking the link in the email (in this tab or another) signs them in: move on.
  const verifiedAcc = state.account;
  useEffect(() => {
    if (!ready) return;
    const go = () => {
      if (verifiedAcc) update({ account: { ...verifiedAcc, verified: true } });
      router.push("/onboarding/business");
    };
    const { data } = supabase().auth.onAuthStateChange((event, session) => {
      if (session && (event === "SIGNED_IN" || event === "INITIAL_SESSION")) go();
    });
    const onFocus = () => api.hasSession().then((ok) => ok && go());
    window.addEventListener("focus", onFocus);
    return () => {
      data.subscription.unsubscribe();
      window.removeEventListener("focus", onFocus);
    };
  }, [ready, verifiedAcc, update, router]);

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
    try {
      await api.verifyCode(acc.contact, digits.join(""));
      update({ account: { ...acc, verified: true } });
      router.push("/onboarding/business");
    } catch (err) {
      setLoading(false);
      setError(api.errorText(err));
    }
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
        sub={isEmail ? `We sent a confirmation email to ${target}. Tap the link in it, or type the 6-digit code here.` : `We sent a 6-digit code by SMS to ${target}. Type it here to confirm your number.`}
      />
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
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
                onClick={async () => {
                  setSeconds(30);
                  try {
                    await api.resendCode(acc.contact);
                    setInfo(isEmail ? "We sent a new email." : "We sent a new code by SMS.");
                  } catch (err) {
                    setError(api.errorText(err));
                  }
                }}
              >
                Resend code
              </button>
            )}
            <button
              type="button"
              className="font-semibold text-link hover:underline"
              onClick={() =>
                setInfo(
                  isEmail
                    ? "Can't find it? Check Spam or Promotions, or wait a minute and tap Resend."
                    : `SMS can take a minute. Check the number is right (${target}), or go back and change it.`,
                )
              }
            >
              {isEmail ? "No email?" : "No SMS?"}
            </button>
          </div>
        </fieldset>
        {info && <Notice tone="success">{info}</Notice>}
        <PrimaryButton loading={loading}>Verify and continue</PrimaryButton>
      </form>
    </OnboardingShell>
  );
}
