"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthShell } from "@/components/onboarding/AuthShell";
import { BRANDS } from "@/components/onboarding/brands";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { Alert, Divider, FormHeading } from "@/components/ui/Feedback";
import * as api from "@/lib/onboarding/api";
import { nextRoute, useOnboarding } from "@/lib/onboarding/store";
import { normaliseContact, signInSchema, validate, type FieldErrors } from "@/lib/onboarding/validation";

type Values = { contact: string; password: string };

export default function SignInPage() {
  const router = useRouter();
  const { state } = useOnboarding();
  const [values, setValues] = useState<Values>({ contact: "", password: "" });
  const [errors, setErrors] = useState<FieldErrors<Values>>({});
  const [notice, setNotice] = useState<{ tone: "error" | "info"; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const set = (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: undefined }));
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    const res = validate(signInSchema, values);
    if (!res.ok) return setErrors(res.errors);

    setLoading(true);
    await api.signIn();
    const hash = await api.hashPassword(res.data.password);
    const acc = state.account;
    if (!acc || acc.contact !== normaliseContact(res.data.contact) || acc.passwordHash !== hash) {
      setLoading(false);
      setNotice({ tone: "error", text: "That email/phone and password don't match an account. Check them and try again." });
      return;
    }
    router.push(nextRoute(state));
  }

  return (
    <AuthShell
      brand={BRANDS.signIn}
      topRight={
        <>
          New to CAFCO?{" "}
          <Link href="/sign-up" className="font-semibold text-brand-ink underline underline-offset-2">
            Create account
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3">
        <FormHeading title="Welcome to CAFCO" subtitle="Sign in to manage your business" />
        <div className="mt-1 flex flex-col gap-3">
          <Button
            variant="social"
            size="md"
            fullWidth
            icon="/icons/google.svg"
            onClick={() => setNotice({ tone: "info", text: "Google sign-in will be switched on when the CAFCO backend is connected." })}
          >
            Continue with Google
          </Button>
          <Button
            variant="social"
            size="md"
            fullWidth
            icon="/icons/apple.svg"
            onClick={() => setNotice({ tone: "info", text: "Apple sign-in will be switched on when the CAFCO backend is connected." })}
          >
            Continue with Apple
          </Button>
        </div>
        <Divider label="Or sign in with" />

        {notice && <Alert tone={notice.tone}>{notice.text}</Alert>}

        <TextField
          label="Email or phone"
          placeholder="Enter your email or phone number"
          autoComplete="username"
          value={values.contact}
          onChange={set("contact")}
          error={errors.contact}
        />
        <div className="flex flex-col gap-2">
          <TextField
            label="Password"
            type="password"
            placeholder="Enter password"
            autoComplete="current-password"
            value={values.password}
            onChange={set("password")}
            error={errors.password}
          />
          <button
            type="button"
            className="self-start text-xs text-[#393939] underline underline-offset-2 hover:text-ink"
            onClick={() => setNotice({ tone: "info", text: "Password reset by email/SMS will be available when the backend is connected." })}
          >
            Forgot password?
          </button>
        </div>
        <Button type="submit" fullWidth loading={loading} className="mt-1">
          Sign in
        </Button>
      </form>
    </AuthShell>
  );
}
