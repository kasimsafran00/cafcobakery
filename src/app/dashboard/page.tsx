"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/onboarding/Logo";
import { useGuard } from "@/components/onboarding/useGuard";
import { Button } from "@/components/ui/Button";
import { Card, Chip } from "@/components/ui/Feedback";
import { useOnboarding } from "@/lib/onboarding/store";

/** Placeholder until the real dashboard (Step 5) is built. */
export default function DashboardPage() {
  const ready = useGuard("team");
  const { state, reset } = useOnboarding();
  const router = useRouter();
  if (!ready) return null;

  const b = state.business!;
  return (
    <div className="min-h-dvh bg-shell p-2">
      <div className="min-h-[calc(100dvh-16px)] rounded-[18px] bg-white px-6 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Logo />
          <Chip>Owner</Chip>
        </div>
        <div className="mx-auto mt-12 max-w-2xl">
          <p className="text-sm text-muted">Good day, {state.account?.name}</p>
          <h1 className="mt-1 text-3xl font-bold">{b.name}</h1>
          <p className="mt-1 text-sm text-muted">
            {b.type} · {b.city} {b.pin}
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <Card>
              <p className="text-xs text-muted">Products</p>
              <p className="text-2xl font-bold">{state.products?.items.length ?? 0}</p>
            </Card>
            <Card>
              <p className="text-xs text-muted">Units in stock</p>
              <p className="text-2xl font-bold">
                {(state.products?.items ?? []).reduce((s, p) => s + p.quantity, 0).toLocaleString("en-IN")}
              </p>
            </Card>
            <Card>
              <p className="text-xs text-muted">Team members</p>
              <p className="text-2xl font-bold">{state.team.length}</p>
            </Card>
          </div>
          <p className="mt-8 rounded-lg bg-brand-soft px-4 py-3 text-sm">
            The manager dashboard is the next step in the build plan. Onboarding is complete.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/styleguide" className="text-sm font-semibold text-brand-ink underline">
              View design system
            </Link>
            <Button
              variant="link"
              className="text-sm text-danger"
              onClick={() => {
                reset();
                router.push("/sign-up");
              }}
            >
              Reset demo data
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
