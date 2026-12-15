"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Divider, Field, Heading, OnboardingShell, PrimaryButton, SocialButtons } from "@/components/onboarding/kit";
import { Notice } from "@/components/onboarding/Notice";
import * as api from "@/lib/onboarding/api";
import { demoState, nextRoute, useOnboarding } from "@/lib/onboarding/store";
import { isEmailOrPhone, normaliseContact, signInSchema, validate, type FieldErrors } from "@/lib/onboarding/validation";

type Values = { contact: string; password: string };

export default function SignInPage() {
  const router = useRouter();
  const { state, update } = useOnboarding();
  const [values, setValues] = useState<Values>({ contact: "", password: "" });
  const [errors, setErrors] = useState<FieldErrors<Values>>({});
  const [notice, setNotice] = useState<{ tone: "error" | "info"; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  // Came back from "Use your email instead" on the SMS reset screen.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("use") === "email")
      setNotice({ tone: "info", text: "Enter your email above and tap Forgot password: we’ll email you a reset link instead." });
  }, []);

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
    try {
      const loaded = await api.signIn(normaliseContact(res.data.contact), res.data.password);
      update(loaded);
      router.push(nextRoute(loaded));
    } catch (err) {
      setLoading(false);
      setNotice({ tone: "error", text: api.errorText(err) });
    }
  }

  async function forgot() {
    const contact = normaliseContact(values.contact);
    if (!isEmailOrPhone(contact)) {
      setErrors({ contact: "Enter your email or mobile number above, then tap Forgot password" });
      return;
    }
    try {
      await api.sendPasswordReset(contact);
      if (!contact.includes("@")) {
        router.push(`/reset-password?phone=${contact}`);
        return;
      }
      setNotice({ tone: "info", text: `We sent a reset link to ${contact}. Open it on this device to choose a new password.` });
    } catch (err) {
      setNotice({ tone: "error", text: api.errorText(err) });
    }
  }

  async function google() {
    setNotice(null);
    try {
      await api.signInWithGoogle();
    } catch (err) {
      setNotice({ tone: "error", text: api.errorText(err) });
    }
  }

  async function openDemo() {
    await api.signOut();
    update(demoState());
    router.push("/dashboard");
  }

  const bakery = state.business?.name;

  return (
    <OnboardingShell
      scene={{
        mode: "shop",
        signTop: "CAFCO",
        signName: "Welcome back",
        stocked: true,
        open: true,
        van: bakery ?? "CAFCO",
        caption: { title: "Your shop’s ready when you are.", text: "Sign in to see today’s orders, stock and deliveries." },
      }}
      topRight={
        <>
          New to CAFCO?{" "}
          <Link href="/sign-up" className="font-semibold text-link hover:underline">
            Create account
          </Link>
        </>
      }
    >
      <Heading before="Welcome back to your" accent="bakery." sub="Sign in to see today’s orders, stock and deliveries." />

      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}
        <Field
          label="Email or mobile number"
          placeholder="you@bakery.com or 98765 43210"
          autoComplete="username"
          value={values.contact}
          onChange={set("contact")}
          error={errors.contact}
        />
        <div className="flex flex-col gap-2">
          <Field
            label="Password"
            type="password"
            placeholder="Your password"
            autoComplete="current-password"
            value={values.password}
            onChange={set("password")}
            error={errors.password}
          />
          <button
            type="button"
            className="self-end text-xs font-semibold text-link hover:underline"
            onClick={forgot}
          >
            Forgot password?
          </button>
        </div>
        <PrimaryButton loading={loading}>Sign in</PrimaryButton>
        <Divider label="or" />
        <SocialButtons
          onPick={(p) => (p === "google" ? google() : setNotice({ tone: "info", text: "Apple sign-in is coming soon. Use Google or your email for now." }))}
        />
        <button type="button" onClick={openDemo} className="mt-1 text-center text-xs font-semibold text-link hover:underline">
          Just looking? Open the demo bakery →
        </button>
      </form>
    </OnboardingShell>
  );
}
