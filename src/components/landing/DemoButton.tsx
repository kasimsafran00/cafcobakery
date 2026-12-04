"use client";

import { useRouter } from "next/navigation";
import { demoState, useOnboarding } from "@/lib/onboarding/store";

/** Loads the sample "Sunrise Bakers" workspace and opens the owner dashboard. */
export function DemoButton({ className, children }: { className?: string; children: React.ReactNode }) {
  const router = useRouter();
  const { state, update } = useOnboarding();
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        if (!state.completedAt) update(demoState());
        router.push("/dashboard");
      }}
    >
      {children}
    </button>
  );
}
