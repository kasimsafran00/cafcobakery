"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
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
  const { state, update } = useOnboarding();
  const [values, setValues] = useState<Values>({ name: "", contact: "", password: "" });
  const [errors, setErrors] = useState<FieldErrors<Values>>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);

  // Came back from "Use your email instead" on the SMS code screen: keep the name, ask for an email.
  const prevName = state.account?.name ?? "";
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("use") !== "email") return;
    setValues((v) => ({ ...v, name: v.name || prevName, contact: "" }));
    setHint("No problem. Enter your email address this time and we’ll send the code there.");
  }, [prevName]);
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
    setNotice(null);
    const contact = normaliseContact(res.data.contact);
    try {
      const { needsVerify } = await api.createAccount({ name: res.data.name, contact, password: res.data.password });
      update({
        ...EMPTY_STATE,
        account: { name: res.data.name, contact, passwordHash: "", createdAt: new Date().toISOString(), verified: !needsVerify },
      });
      router.push(needsVerify ? "/onboarding/verify" : "/onboarding/business");
    } catch (err) {
      setLoading(false);
      setNotice(api.errorText(err));
    }
  }

  async function google() {
    setNotice(null);
    try {
      await api.signInWithGoogle();
    } catch (err) {
      setNotice(api.errorText(err));
    }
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
        {hint && !notice && <Notice tone="info">{hint}</Notice>}
        {notice && <Notice tone="error">{notice}</Notice>}
        <SocialButtons onPick={(p) => (p === "google" ? google() : setNotice("Apple sign-up is coming soon. Use Google or your email for now."))} />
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
