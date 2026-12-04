"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ErrorSummary, Field, Heading, OnboardingShell, PrimaryButton, SocialButtons, StepPills } from "@/components/onboarding/kit";
import { Notice } from "@/components/onboarding/Notice";
import * as api from "@/lib/onboarding/api";
import { useOnboarding } from "@/lib/onboarding/store";
import { EMPTY_STATE } from "@/lib/onboarding/types";
import { normaliseContact, signUpSchema, validate, type FieldErrors } from "@/lib/onboarding/validation";

type Values = { name: string; contact: string; password: string };
const LABELS = { name: "Your name", contact: "Email or mobile number", password: "Password" };

export default function SignUpPage() {
  const router = useRouter();
  const { update } = useOnboarding();
  const [values, setValues] = useState<Values>({ name: "", contact: "", password: "" });
  const [errors, setErrors] = useState<FieldErrors<Values>>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const set = (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: undefined }));
  };

  // Check a field when the owner leaves it.
  const check = (k: keyof Values) => () => {
    if (!values[k]) return;
    const res = validate(signUpSchema, values);
    if (!res.ok && res.errors[k]) setErrors((er) => ({ ...er, [k]: res.errors[k] }));
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = validate(signUpSchema, values);
    if (!res.ok) return setErrors(res.errors);

    setLoading(true);
    await api.createAccount();
    const passwordHash = await api.hashPassword(res.data.password);
    update({
      ...EMPTY_STATE,
      account: {
        name: res.data.name,
        contact: normaliseContact(res.data.contact),
        passwordHash,
        createdAt: new Date().toISOString(),
        verified: false,
      },
    });
    router.push("/onboarding/verify");
  }

  const name = values.name.trim();

  return (
    <OnboardingShell
      scene={{
        mode: "empty",
        reservedFor: name.length >= 2 ? name : null,
        caption: { title: "Every great bakery starts with you.", text: "Create your owner login to reserve your spot." },
      }}
      topRight={
        <>
          Have an account?{" "}
          <Link href="/sign-in" className="font-semibold text-link hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <StepPills current={0} />
      <Heading
        before="Let’s build your"
        accent="bakery."
        sub="Start with your owner login. Every step adds something real to your shop on the right."
      />
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <ErrorSummary errors={errors} labels={LABELS} />
        {notice && <Notice>{notice}</Notice>}
        <SocialButtons onPick={(p) => setNotice(`${p === "google" ? "Google" : "Apple"} sign-up arrives with the CAFCO backend.`)} />
        <Field
          label="Your name"
          placeholder="Full name"
          autoComplete="name"
          value={values.name}
          onChange={set("name")}
          onBlur={check("name")}
          error={errors.name}
          note={name.length >= 2 ? "Your name is on the signpost →" : undefined}
        />
        <Field
          label="Email or mobile number"
          placeholder="you@bakery.com or 98765 43210"
          autoComplete="username"
          value={values.contact}
          onChange={set("contact")}
          onBlur={check("contact")}
          error={errors.contact}
        />
        <Field
          label="Password"
          type="password"
          placeholder="At least 8 characters"
          autoComplete="new-password"
          value={values.password}
          onChange={set("password")}
          onBlur={check("password")}
          error={errors.password}
        />
        <PrimaryButton loading={loading} className="mt-1">
          Create account
        </PrimaryButton>
        <p className="text-[11px] text-cocoa">By continuing you agree to CAFCO’s Terms and Privacy Policy.</p>
      </form>
    </OnboardingShell>
  );
}
