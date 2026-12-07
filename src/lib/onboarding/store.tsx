"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { EMPTY_STATE, type OnboardingState } from "./types";

/**
 * Client-side onboarding state, persisted to localStorage.
 *
 * Supabase (see `api.ts`) is the source of truth for signed-up owners; this
 * store caches the wizard between pages and holds the offline demo bakery.
 */
const STORAGE_KEY = "cafco.onboarding.v6";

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

  // Signing out clears the local copy and the Supabase session.
  const reset = useCallback(() => {
    setState(EMPTY_STATE);
    supabase().auth.signOut().catch(() => undefined);
  }, []);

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
  if (!s.account.verified) return "/onboarding/verify";
  if (!s.business) return "/onboarding/business";
  if (!s.products) return "/onboarding/products";
  if (!s.teamDone) return "/onboarding/team";
  if (!s.completedAt) return "/onboarding/complete";
  return "/dashboard";
}

/** A finished sample workspace, so visitors can open the dashboard without signing up. */
export function demoState(): OnboardingState {
  return {
    account: { name: "Ameen M.", contact: "demo@cafco.app", passwordHash: "", createdAt: new Date().toISOString(), verified: true },
    business: { name: "Sunrise Bakers", kind: "Wholesale", city: "Kozhikode", pin: "673001", gstin: "" },
    products: { items: [], source: "sample", fileName: null, skipped: false },
    team: [
      { id: "d1", name: "Amina Rahman", contact: "amina@sunrisebakers.in", role: "Sales" },
      { id: "d2", name: "Nihal K", contact: "9876543210", role: "Driver" },
    ],
    teamDone: "invited",
    completedAt: new Date().toISOString(),
  };
}
