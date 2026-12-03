"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { EMPTY_STATE, type OnboardingState } from "./types";

/**
 * Client-side onboarding state, persisted to localStorage.
 *
 * This is a stand-in for the real backend so the flow can be built and tested
 * end to end. When Supabase is connected, the calls in `api.ts` become the
 * source of truth and this store only caches the in-progress wizard.
 */
const STORAGE_KEY = "cafco.onboarding.v1";

type Ctx = {
  state: OnboardingState;
  hydrated: boolean;
  update: (patch: Partial<OnboardingState> | ((s: OnboardingState) => Partial<OnboardingState>)) => void;
  reset: () => void;
};

const OnboardingContext = createContext<Ctx | null>(null);

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<OnboardingState>(EMPTY_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setState({ ...EMPTY_STATE, ...JSON.parse(raw) });
    } catch {
      // Storage unavailable or corrupt: start fresh.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota / private-mode errors; state still lives in memory.
    }
  }, [state, hydrated]);

  const update = useCallback<Ctx["update"]>((patch) => {
    setState((s) => ({ ...s, ...(typeof patch === "function" ? patch(s) : patch) }));
  }, []);

  const reset = useCallback(() => setState(EMPTY_STATE), []);

  const value = useMemo(() => ({ state, hydrated, update, reset }), [state, hydrated, update, reset]);
  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

export function useOnboarding() {
  const ctx = useContext(OnboardingContext);
  if (!ctx) throw new Error("useOnboarding must be used inside <OnboardingProvider>");
  return ctx;
}

/** The first onboarding route the user still needs to complete. */
export function nextRoute(s: OnboardingState): string {
  if (!s.account) return "/sign-up";
  if (!s.business) return "/onboarding/business";
  if (!s.products) return "/onboarding/products";
  if (!s.teamDone) return "/onboarding/team";
  if (!s.completedAt) return "/onboarding/complete";
  return "/dashboard";
}
