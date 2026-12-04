"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Divider, Field, Heading, OnboardingShell, PrimaryButton, SocialButtons } from "@/components/onboarding/kit";
import { Notice } from "@/components/onboarding/Notice";
import * as api from "@/lib/onboarding/api";
import { demoState, nextRoute, useOnboarding } from "@/lib/onboarding/store";
import { normaliseContact, signInSchema, validate, type FieldErrors } from "@/lib/onboarding/validation";

type Values = { contact: string; password: string };

export default function SignInPage() {
  const router = useRouter();
  const { state, update } = useOnboarding();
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
      setNotice({
        tone: "error",
        text: "That email or number and password don't match. Check them, or use Forgot password.",
      });
      return;
    }
    router.push(nextRoute(state));
  }

  function openDemo() {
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
            onClick={() => setNotice({ tone: "info", text: "Password reset by email or SMS arrives with the CAFCO backend." })}
          >
            Forgot password?
          </button>
        </div>
        <PrimaryButton loading={loading}>Sign in</PrimaryButton>
        <Divider label="or" />
        <SocialButtons
          onPick={(p) =>
            setNotice({ tone: "info", text: `${p === "google" ? "Google" : "Apple"} sign-in arrives with the CAFCO backend.` })
          }
        />
        <button type="button" onClick={openDemo} className="mt-1 text-center text-xs font-semibold text-link hover:underline">
          Just looking? Open the demo bakery →
        </button>
      </form>
    </OnboardingShell>
  );
}
