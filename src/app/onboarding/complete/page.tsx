"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { AuthShell } from "@/components/onboarding/AuthShell";
import { BRANDS } from "@/components/onboarding/brands";
import { useGuard } from "@/components/onboarding/useGuard";
import { FormHeading } from "@/components/ui/Feedback";
import { useOnboarding } from "@/lib/onboarding/store";

function CheckItem({ done, children }: { done: boolean; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-[9px] text-[13px] font-semibold text-ink">
      <span
        aria-hidden
        className={
          done
            ? "grid size-[18px] place-items-center rounded-[5px] bg-brand text-[11px] leading-none font-bold text-ink-2"
            : "size-[18px] rounded-[5px] border border-[#e6d6a3] bg-brand-soft"
        }
      >
        {done && "✓"}
      </span>
      <span>
        <span className="sr-only">{done ? "Done: " : "To do: "}</span>
        {children}
      </span>
    </li>
  );
}

export default function CompletePage() {
  const ready = useGuard("team");
  const { state, update } = useOnboarding();

  useEffect(() => {
    if (ready && !state.completedAt) update({ completedAt: new Date().toISOString() });
  }, [ready, state.completedAt, update]);

  if (!ready) return null;

  const products = state.products;
  const n = products?.items.length ?? 0;
  const team = state.team.length;
  const plural = (c: number, w: string) => `${c} ${w}${c === 1 ? "" : "s"}`;

  return (
    <AuthShell brand={BRANDS.complete} topRight={<span className="tracking-wide">SETUP COMPLETE</span>}>
      <div className="flex flex-col items-center gap-[39px]">
        <Image src="/icons/success-badge.svg" alt="" width={180} height={180} priority className="size-36 sm:size-[180px]" />
        <div className="flex w-full flex-col gap-3">
          <FormHeading title="Your workspace is ready!" subtitle="Your CAFCO business account has been created." />
          <ul className="mt-1 flex flex-col gap-2.5">
            <CheckItem done>Business profile saved{state.business ? ` — ${state.business.name}` : ""}</CheckItem>
            <CheckItem done={n > 0}>
              {n > 0 ? `${plural(n, "product")} added with starting stock` : "Add products anytime from Inventory"}
            </CheckItem>
            <CheckItem done={state.teamDone === "invited" || state.teamDone === "saved"}>
              {state.teamDone === "invited"
                ? `${plural(team, "invitation")} sent`
                : state.teamDone === "saved"
                  ? `${plural(team, "employee")} saved — invite them from Staff`
                  : "Manage your team anytime"}
            </CheckItem>
          </ul>
          <Link
            href="/dashboard"
            className="relative mt-1 inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-lg bg-brand text-[15px] font-bold text-ink-2 shadow-[var(--shadow-btn-inset)] transition hover:brightness-[0.97]"
          >
            Go to dashboard <span aria-hidden>→</span>
          </Link>
          <p className="text-xs text-muted">You can update your business details and preferences anytime.</p>
        </div>
      </div>
    </AuthShell>
  );
}
