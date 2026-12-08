"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Heading, OnboardingShell } from "@/components/onboarding/kit";
import { Notice } from "@/components/onboarding/Notice";
import * as api from "@/lib/onboarding/api";
import { nextRoute, useOnboarding } from "@/lib/onboarding/store";
import { supabase } from "@/lib/supabase";

/**
 * Landing page for links from Supabase: email confirmation, Google sign-in and
 * password reset. The Supabase client reads the session from the URL; we then
 * load the owner's saved onboarding and send them to the next step.
 */
export default function AuthCallbackPage() {
  const router = useRouter();
  const { update } = useOnboarding();
  const [problem, setProblem] = useState<string | null>(null);
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const err = params.get("error_description") || hash.get("error_description");
    if (err) {
      setProblem(err.replace(/\+/g, " "));
      return;
    }
    const next = params.get("next");
    let done = false;
    const finish = async () => {
      if (done) return;
      done = true;
      try {
        if (next === "/reset-password") return router.replace("/reset-password");
        const s = await api.loadState();
        update(s);
        router.replace(nextRoute(s));
      } catch (e) {
        setSignedIn(true);
        setProblem(api.errorText(e));
      }
    };
    const { data } = supabase().auth.onAuthStateChange((_event, session) => {
      if (session) finish();
    });
    api.hasSession().then((ok) => {
      if (ok) finish();
    });
    const t = setTimeout(() => {
      if (!done) setProblem("This link has expired or was already used. Sign in, or ask for a new link.");
    }, 8000);
    return () => {
      data.subscription.unsubscribe();
      clearTimeout(t);
    };
  }, [router, update]);

  return (
    <OnboardingShell
      scene={{
        mode: "shop",
        signTop: "CAFCO",
        signName: "Welcome",
        stocked: true,
        open: true,
        van: "CAFCO",
        caption: { title: "Unlocking the front door.", text: "One moment while we open your bakery." },
      }}
    >
      <Heading
        before={problem ? (signedIn ? "Couldn’t open your" : "That link didn’t") : "Signing you"}
        accent={problem ? (signedIn ? "bakery." : "work.") : "in…"}
        sub={problem ? (signedIn ? "You’re signed in, but loading your details failed." : "No harm done. Try again below.") : "This only takes a second."}
      />
      {problem && (
        <div className="flex flex-col gap-4">
          <Notice tone="error">{problem}</Notice>
          <Link href="/sign-in" className="text-sm font-semibold text-link hover:underline">
            Go to sign in →
          </Link>
        </div>
      )}
    </OnboardingShell>
  );
}
