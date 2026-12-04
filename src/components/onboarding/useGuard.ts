"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useOnboarding } from "@/lib/onboarding/store";
import type { OnboardingState } from "@/lib/onboarding/types";

type Requirement = "account" | "verified" | "business" | "products" | "team";

function redirectFor(s: OnboardingState, needs: Requirement): string | null {
  if (!s.account) return "/sign-up";
  if (needs === "account") return null;
  if (!s.account.verified) return "/onboarding/verify";
  if (needs === "verified") return null;
  if (!s.business) return "/onboarding/business";
  if (needs === "business") return null;
  if (!s.products) return "/onboarding/products";
  if (needs === "products") return null;
  if (!s.teamDone) return "/onboarding/team";
  return null;
}

/**
 * Sends the user back to the earliest unfinished step if they open a later
 * onboarding page directly. Returns `true` once the page is safe to render.
 */
export function useGuard(needs: Requirement) {
  const { state, hydrated } = useOnboarding();
  const router = useRouter();
  const target = hydrated ? redirectFor(state, needs) : null;

  useEffect(() => {
    if (target) router.replace(target);
  }, [target, router]);

  return hydrated && !target;
}
