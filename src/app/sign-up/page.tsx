"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthShell } from "@/components/onboarding/AuthShell";
import { BRANDS, SETUP_STEPS } from "@/components/onboarding/brands";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { Alert, Divider, FormHeading, StepPills } from "@/components/ui/Feedback";
import * as api from "@/lib/onboarding/api";
import { useOnboarding } from "@/lib/onboarding/store";
import { EMPTY_STATE } from "@/lib/onboarding/types";
import { normaliseContact, signUpSchema, validate, type FieldErrors } from "@/lib/onboarding/validation";

type Values = { name: string; contact: string; password: string; confirm: string };

export default function SignUpPage() {
  const router = useRouter();
  const { update } = useOnboarding();
  const [values, setValues] = useState<Values>({ name: "", contact: "", password: "", confirm: "" });
  const [errors, setErrors] = useState<FieldErrors<Values>>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(false);

  const set = (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: undefined }));
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFailed(false);
    const res = validate(signUpSchema, values);
    if (!res.ok) return setErrors(res.errors);

    setLoading(true);
    try {
      await api.createAccount();
      const passwordHash = await api.hashPassword(res.data.password);
      // A new owner account starts a fresh workspace.
      update({
        ...EMPTY_STATE,
        account: {
          name: res.data.name,
          contact: normaliseContact(res.data.contact),
          passwordHash,
          createdAt: new Date().toISOString(),
        },
      });
      router.push("/onboarding/business");
    } catch {
      setFailed(true);
      setLoading(false);
    }
  }

  const sso = (p: string) => setNotice(`${p} sign-up will be switched on when the CAFCO backend is connected.`);

  return (
    <AuthShell
      brand={BRANDS.signUp}
      topRight={
        <>
          Already have an account?{" "}
          <Link href="/sign-in" className="font-semibold text-brand-ink underline underline-offset-2">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3">
        <FormHeading title="Create your CAFCO account" subtitle="Set up your owner account to get started." />
        <StepPills steps={SETUP_STEPS} current={0} />
        <Button variant="social" size="md" fullWidth icon="/icons/google.svg" onClick={() => sso("Google")}>
          Continue with Google
        </Button>
        <Button variant="social" size="md" fullWidth icon="/icons/apple.svg" onClick={() => sso("Apple")}>
          Continue with Apple
        </Button>
        <Divider label="Or sign up with" />

        {notice && <Alert>{notice}</Alert>}
        {failed && (
          <Alert tone="error" title="Couldn't create your account">
            Check your connection and try again. Your details are still filled in.
          </Alert>
        )}

        <TextField
          label="Your name"
          placeholder="e.g. Arun Thomas"
          autoComplete="name"
          value={values.name}
          onChange={set("name")}
          error={errors.name}
        />
        <TextField
          label="Email or phone"
          placeholder="Enter your email or phone number"
          autoComplete="username"
          value={values.contact}
          onChange={set("contact")}
          error={errors.contact}
        />
        <div className="grid gap-3 sm:grid-cols-2 sm:gap-3.5">
          <TextField
            label="Password"
            type="password"
            placeholder="Minimum 8 characters"
            autoComplete="new-password"
            value={values.password}
            onChange={set("password")}
            error={errors.password}
          />
          <TextField
            label="Confirm password"
            type="password"
            placeholder="Re-enter password"
            autoComplete="new-password"
            value={values.confirm}
            onChange={set("confirm")}
            error={errors.confirm}
          />
        </div>
        <p className="text-[11px] text-muted">
          By continuing, you agree to CAFCO&apos;s{" "}
          <Link href="#" className="underline">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link href="#" className="underline">
            Privacy Policy
          </Link>
          .
        </p>
        <Button type="submit" fullWidth loading={loading}>
          Create account
        </Button>
      </form>
    </AuthShell>
  );
}
