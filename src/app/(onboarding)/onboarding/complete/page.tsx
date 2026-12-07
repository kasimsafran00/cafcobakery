"use client";

import Link from "next/link";
import { useEffect } from "react";
import { initials } from "@/components/onboarding/BakeryScene";
import { Check, Heading, OnboardingShell, StepPills } from "@/components/onboarding/kit";
import { useGuard } from "@/components/onboarding/useGuard";
import { cn } from "@/components/ui/cn";
import * as api from "@/lib/onboarding/api";
import { useOnboarding } from "@/lib/onboarding/store";

export default function CompletePage() {
  const ready = useGuard("team");
  const { state, update } = useOnboarding();

  useEffect(() => {
    if (ready && !state.completedAt) {
      update({ completedAt: new Date().toISOString() });
      api.completeOnboarding().catch(() => undefined); // retried on the next sign-in if it fails
    }
  }, [ready, state.completedAt, update]);

  if (!ready) return null;

  const { account, business: b, products, team, teamDone } = state;
  const productCount = products?.items.length ?? 0;
  const rows: { label: string; value: React.ReactNode; done: boolean }[] = [
    { label: "Owner account", value: account!.name, done: true },
    { label: "Bakery profile", value: `${b!.kind} · ${b!.city}`, done: true },
    {
      label: "Products",
      value: productCount ? `${productCount} on the shelves` : <AddNow href="/onboarding/products">Add now</AddNow>,
      done: productCount > 0,
    },
    {
      label: "Team",
      value:
        teamDone === "skipped" || team.length === 0 ? (
          <AddNow href="/onboarding/team">Invite now</AddNow>
        ) : teamDone === "invited" ? (
          `${team.length} invite${team.length > 1 ? "s" : ""} sent`
        ) : (
          `${team.length} saved, not invited`
        ),
      done: team.length > 0,
    },
  ];
  const hasDriver = team.some((t) => t.role === "Driver");

  return (
    <OnboardingShell
      scene={{
        mode: "shop",
        signName: b!.name,
        address: `${b!.city} · ${b!.pin}`,
        stocked: productCount > 0,
        open: true,
        night: true,
        van: hasDriver ? b!.name : null,
        crew: team.map((t) => ({ initials: initials(t.name), name: t.name.split(" ")[0], role: t.role })),
        caption: { title: "Lights on. You’re open.", text: `${b!.name} is ready for its first order.` },
      }}
    >
      <StepPills current={4} />
      <Heading before="You’re" accent="open," after={` ${b!.name}.`} sub="Your shop is built. Here’s everything that’s in place." />

      <ul className="flex flex-col gap-3.5 rounded-2xl bg-field px-4 py-4">
        {rows.map((r) => (
          <li key={r.label} className="flex items-center gap-3 text-sm">
            <span className={cn("grid size-5 place-items-center rounded-full", r.done ? "bg-espresso text-brand" : "border-2 border-dashed border-[#cdb791]")}>
              {r.done && <Check />}
            </span>
            <span className="flex-1 font-semibold">{r.label}</span>
            <span className="text-xs text-cocoa">{r.value}</span>
          </li>
        ))}
      </ul>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <NextCard href="/customers" title="Add your first customer" text="Shops and cafés you supply" icon="M4 10h16M5 10l1-5h12l1 5M6 10v9h12v-9M10 19v-5h4v5" />
        <NextCard href="/deliveries" title="Send the van out" text="Plan today’s delivery route" icon="M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z" />
      </div>

      <Link
        href="/dashboard"
        className="mt-5 flex h-14 w-full items-center justify-between rounded-full bg-espresso pr-2 pl-6 text-[15px] font-semibold text-white shadow-[0_12px_24px_rgba(46,29,19,0.25)] hover:bg-[#3b2619]"
      >
        Go to dashboard
        <span className="grid size-10 place-items-center rounded-full bg-brand text-espresso">→</span>
      </Link>
    </OnboardingShell>
  );
}

function AddNow({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="font-semibold text-link hover:underline">
      {children} →
    </Link>
  );
}

function NextCard({ href, title, text, icon }: { href: string; title: string; text: string; icon: string }) {
  return (
    <Link href={href} className="rounded-2xl border border-[#efe3cd] bg-white p-4 transition hover:border-brand">
      <span className="grid size-9 place-items-center rounded-xl bg-brand-soft">
        <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden>
          <path d={icon} />
        </svg>
      </span>
      <span className="mt-3 block text-sm font-semibold">{title}</span>
      <span className="mt-0.5 block text-xs text-cocoa">{text}</span>
    </Link>
  );
}
