"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Field, Heading, OnboardingShell, PrimaryButton } from "@/components/onboarding/kit";
import { CodeDelivery } from "@/components/onboarding/CodeDelivery";
import { Notice } from "@/components/onboarding/Notice";
import * as api from "@/lib/onboarding/api";
import { nextRoute, useOnboarding } from "@/lib/onboarding/store";

/** Opened from the password reset email (via /auth/callback), or from Forgot password with ?phone= after an SMS code was sent. */
export default function ResetPasswordPage() {
  const router = useRouter();
  const { update } = useOnboarding();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState<string | null>(null);
  const [code, setCode] = useState("");

  useEffect(() => {
    setPhone(new URLSearchParams(window.location.search).get("phone"));
    api.hasSession().then(setSignedIn);
  }, []);

  async function onCode(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\d{6}$/.test(code)) return setError("Enter the 6-digit code from the SMS");
    setLoading(true);
    try {
      await api.verifyResetCode(phone!, code);
      setLoading(false);
      setError(null);
      setSignedIn(true);
      setPhone(null);
    } catch (err) {
      setLoading(false);
      setError(api.errorText(err));
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) return setError("Use at least 8 characters");
    setLoading(true);
    try {
      await api.updatePassword(password);
      const s = await api.loadState();
      update(s);
      router.replace(nextRoute(s));
    } catch (err) {
      setLoading(false);
      setError(api.errorText(err));
    }
  }

  return (
    <OnboardingShell
      scene={{
        mode: "shop",
        signTop: "CAFCO",
        signName: "Welcome back",
        stocked: true,
        open: true,
        van: "CAFCO",
        caption: { title: "A fresh key for the shop.", text: "Pick a new password and you’re back in." },
      }}
    >
      <Heading before="Choose a new" accent="password." sub={phone && !signedIn ? "Type the 6-digit code from the SMS, then pick your new password." : "Use at least 8 characters."} />
      {phone && !signedIn ? (
        <form onSubmit={onCode} noValidate className="flex flex-col gap-4">
          <Field
            label="SMS code"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="6-digit code"
            value={code}
            onChange={(e) => {
              setCode(e.target.value.replace(/\D/g, "").slice(0, 6));
              setError(null);
            }}
            error={error ?? undefined}
          />
          <CodeDelivery
            channel="sms"
            target={`+91 ${phone.slice(0, 5)} ${phone.slice(5)}`}
            resend={() => api.sendPasswordReset(phone)}
            fallbackHref="/sign-in?use=email"
            onResent={() => setCode("")}
          />
          <PrimaryButton loading={loading}>Check code</PrimaryButton>
        </form>
      ) : signedIn === false ? (
        <Notice tone="error">This reset link has expired. Go to Sign in and tap Forgot password again.</Notice>
      ) : (
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          <Field
            label="New password"
            type="password"
            placeholder="At least 8 characters"
            autoComplete="new-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError(null);
            }}
            error={error ?? undefined}
          />
          <PrimaryButton loading={loading}>Save and sign in</PrimaryButton>
        </form>
      )}
    </OnboardingShell>
  );
}
