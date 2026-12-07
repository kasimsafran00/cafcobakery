"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { initials } from "@/components/onboarding/BakeryScene";
import { BackLink, Heading, OnboardingShell, PrimaryButton, SecondaryButton, StepPills } from "@/components/onboarding/kit";
import { Notice } from "@/components/onboarding/Notice";
import { useGuard } from "@/components/onboarding/useGuard";
import * as api from "@/lib/onboarding/api";
import { useOnboarding } from "@/lib/onboarding/store";
import { ROLE_ACCESS } from "@/lib/onboarding/types";

export default function TeamReviewPage() {
  const ready = useGuard("products");
  const router = useRouter();
  const { state, update } = useOnboarding();
  const [loading, setLoading] = useState<"invite" | "save" | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const empty = ready && state.team.length === 0 && !loading;
  useEffect(() => {
    if (empty) router.replace("/onboarding/team");
  }, [empty, router]);
  if (!ready || empty) return null;

  const team = state.team;

  async function finish(sendInvites: boolean) {
    setLoading(sendInvites ? "invite" : "save");
    setFailed(null);
    try {
      await api.saveTeam(team, sendInvites ? "invited" : "saved");
      update({ teamDone: sendInvites ? "invited" : "saved" });
      router.push("/onboarding/complete");
    } catch (err) {
      setLoading(null);
      setFailed(api.errorText(err));
    }
  }

  const b = state.business!;
  return (
    <OnboardingShell
      footer="save"
      scene={{
        mode: "shop",
        signName: b.name,
        address: `${b.city} · ${b.pin}`,
        stocked: (state.products?.items.length ?? 0) > 0,
        van: team.some((t) => t.role === "Driver") ? b.name : null,
        crew: team.map((t) => ({ initials: initials(t.name), name: t.name.split(" ")[0], role: t.role })),
        caption: { title: "Meet the morning shift.", text: "Everyone here gets an invite when you continue." },
      }}
      topRight={<BackLink href="/onboarding/team" />}
    >
      <StepPills current={3} />
      <Heading before="Check your" accent="crew." sub="Make sure everyone’s details are right before the invites go out." />

      <ul className="flex flex-col gap-3">
        {team.map((t) => (
          <li key={t.id} className="rounded-2xl border border-[#efe3cd] bg-white p-4">
            <div className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-full bg-brand text-xs font-bold">{initials(t.name)}</span>
              <span className="flex-1">
                <span className="block text-sm font-semibold">{t.name}</span>
                <span className="mt-0.5 inline-block rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-semibold">{t.role}</span>
              </span>
              <Link href="/onboarding/team" className="text-xs font-semibold text-link hover:underline">
                Edit
              </Link>
              <button
                type="button"
                className="text-xs font-semibold text-cocoa hover:underline"
                onClick={() => update({ team: team.filter((x) => x.id !== t.id) })}
              >
                Remove
              </button>
            </div>
            <dl className="mt-3 grid grid-cols-[70px_1fr] gap-y-1.5 border-t border-[#f1e7d6] pt-3 text-xs">
              <dt className="text-cocoa">Contact</dt>
              <dd>{t.contact.includes("@") ? t.contact : `${t.contact.slice(0, 5)} ${t.contact.slice(5)}`}</dd>
              <dt className="text-cocoa">Access</dt>
              <dd>{ROLE_ACCESS[t.role]}</dd>
            </dl>
          </li>
        ))}
      </ul>
      <Link href="/onboarding/team" className="mt-4 inline-block text-xs font-semibold text-link hover:underline">
        + Add another person
      </Link>

      {failed && <Notice tone="error" className="mt-4">{failed}</Notice>}
      <PrimaryButton type="button" loading={loading === "invite"} onClick={() => finish(true)} className="mt-5">
        Send {team.length} invite{team.length > 1 ? "s" : ""}
      </PrimaryButton>
      <SecondaryButton className="mt-3" disabled={!!loading} onClick={() => finish(false)}>
        Save and invite later
      </SecondaryButton>
      <p className="mt-2 text-center text-[11px] text-cocoa">Saved people show up in Staff. You can invite them anytime.</p>
    </OnboardingShell>
  );
}
