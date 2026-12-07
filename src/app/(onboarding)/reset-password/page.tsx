"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Field, Heading, OnboardingShell, PrimaryButton } from "@/components/onboarding/kit";
import { Notice } from "@/components/onboarding/Notice";
import * as api from "@/lib/onboarding/api";
import { nextRoute, useOnboarding } from "@/lib/onboarding/store";

/** Opened from the password reset email (via /auth/callback). */
export default function ResetPasswordPage() {
  const router = useRouter();
  const { update } = useOnboarding();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.hasSession().then(setSignedIn);
  }, []);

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
      <Heading before="Choose a new" accent="password." sub="Use at least 8 characters." />
      {signedIn === false ? (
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
