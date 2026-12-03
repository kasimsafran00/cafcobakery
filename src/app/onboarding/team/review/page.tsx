"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthShell } from "@/components/onboarding/AuthShell";
import { BRANDS, SETUP_STEPS } from "@/components/onboarding/brands";
import { EmployeeCard } from "@/components/onboarding/EmployeeCard";
import { useGuard } from "@/components/onboarding/useGuard";
import { Button } from "@/components/ui/Button";
import { Alert, FormHeading, StepPills } from "@/components/ui/Feedback";
import * as api from "@/lib/onboarding/api";
import { useOnboarding } from "@/lib/onboarding/store";

export default function ReviewTeamPage() {
  const ready = useGuard("products");
  if (!ready) return null;
  return <ReviewTeam />;
}

function ReviewTeam() {
  const router = useRouter();
  const { state, update } = useOnboarding();
  const [loading, setLoading] = useState<"invite" | "save" | null>(null);
  const [failed, setFailed] = useState(false);
  const team = state.team;

  useEffect(() => {
    if (team.length === 0 && !loading) router.replace("/onboarding/team");
  }, [team.length, loading, router]);

  async function finish(sendInvites: boolean) {
    setFailed(false);
    setLoading(sendInvites ? "invite" : "save");
    try {
      await api.saveTeam({ sendInvites });
      update({
        team: team.map((e) => ({ ...e, status: sendInvites ? "invited" : "saved" })),
        teamDone: sendInvites ? "invited" : "saved",
      });
      router.push("/onboarding/complete");
    } catch {
      setFailed(true);
      setLoading(null);
    }
  }

  return (
    <AuthShell brand={BRANDS.review} topRight={<span className="tracking-wide">STEP 4 OF 4</span>}>
      <div className="flex flex-col gap-2.5">
        <FormHeading title="Review your team" subtitle="Check details before you send or save for later." />
        <StepPills steps={SETUP_STEPS} current={3} />

        {failed && (
          <Alert tone="error" title="Couldn't save your team">
            Nothing was sent. Check your connection and try again.
          </Alert>
        )}

        <div className="flex max-h-[44vh] flex-col gap-2.5 overflow-y-auto pr-0.5">
          {team.map((e, i) => (
            <EmployeeCard
              key={e.id}
              employee={e}
              index={i + 1}
              onEdit={() => router.push(`/onboarding/team?edit=${e.id}`)}
              onRemove={() => update({ team: team.filter((x) => x.id !== e.id) })}
            />
          ))}
        </div>

        <Button variant="link" className="self-start text-sm" onClick={() => router.push("/onboarding/team")}>
          +&nbsp;&nbsp;Add another employee
        </Button>
        <Button fullWidth arrow onClick={() => finish(true)} loading={loading === "invite"} disabled={loading === "save"}>
          Send invitation{team.length === 1 ? "" : "s"} &amp; finish
        </Button>
        <Button variant="secondary" fullWidth onClick={() => finish(false)} loading={loading === "save"} disabled={loading === "invite"}>
          Save and invite later
        </Button>
        <p className="text-[11px] text-muted-2">
          Saved employees will appear in Staff Management. You can invite them later.
        </p>
      </div>
    </AuthShell>
  );
}
