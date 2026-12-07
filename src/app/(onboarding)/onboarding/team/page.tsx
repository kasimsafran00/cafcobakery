"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { initials } from "@/components/onboarding/BakeryScene";
import { BackLink, Field, Heading, OnboardingShell, PrimaryButton, SelectField, StepPills } from "@/components/onboarding/kit";
import { Notice } from "@/components/onboarding/Notice";
import { useGuard } from "@/components/onboarding/useGuard";
import * as api from "@/lib/onboarding/api";
import { useOnboarding } from "@/lib/onboarding/store";
import { ROLES, type Employee, type Role } from "@/lib/onboarding/types";
import { employeeSchema, normaliseContact, validate, type FieldErrors } from "@/lib/onboarding/validation";

type Draft = { name: string; contact: string; role: Role | "" };
const EMPTY: Draft = { name: "", contact: "", role: "" };

export default function TeamPage() {
  const ready = useGuard("products");
  const router = useRouter();
  const { state, update } = useOnboarding();
  const [team, setTeam] = useState<Employee[]>(state.team);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors<Draft>>({});
  const [failed, setFailed] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  if (!ready) return null;

  const isBlank = !draft.name.trim() && !draft.contact.trim() && !draft.role;

  /** Validates the draft; returns the new employee or null. */
  function takeDraft(): Employee | null {
    const res = validate(employeeSchema, draft);
    if (!res.ok) {
      setErrors(res.errors);
      return null;
    }
    const contact = normaliseContact(res.data.contact);
    if (team.some((t) => t.contact === contact)) {
      setErrors({ contact: "This person is already on the list" });
      return null;
    }
    return { id: crypto.randomUUID(), name: res.data.name, contact, role: res.data.role };
  }

  function add() {
    const emp = takeDraft();
    if (!emp) return;
    setTeam((t) => [...t, emp]);
    setDraft(EMPTY);
    setErrors({});
  }

  async function next(skip = false) {
    let list = team;
    if (!skip && !isBlank) {
      const emp = takeDraft();
      if (!emp) return;
      list = [...team, emp];
    }
    if (!skip && list.length === 0) {
      setErrors({ name: "Add at least one person, or skip and invite people later" });
      return;
    }
    setLoading(true);
    if (skip) {
      try {
        await api.saveTeam([], "skipped");
        update({ team: [], teamDone: "skipped" });
        router.push("/onboarding/complete");
      } catch (err) {
        setLoading(false);
        setFailed(api.errorText(err));
      }
    } else {
      update({ team: list });
      router.push("/onboarding/team/review");
    }
  }

  const b = state.business!;
  const hasProducts = (state.products?.items.length ?? 0) > 0;
  return (
    <OnboardingShell
      footer="save"
      scene={{
        mode: "shop",
        signName: b.name,
        address: `${b.city} · ${b.pin}`,
        stocked: hasProducts,
        van: team.some((t) => t.role === "Driver") ? b.name : null,
        crew: team.map((t) => ({ initials: initials(t.name), name: t.name.split(" ")[0], role: t.role })),
        caption: team.length
          ? { title: "The crew has arrived.", text: "Invited staff show up ready to work." }
          : { title: "Who’s on the morning shift?", text: "Add a driver and the van pulls up." },
      }}
      topRight={<BackLink href="/onboarding/products" />}
    >
      <StepPills current={3} />
      <Heading before="Bring in your" accent="crew." sub="Invites go out by SMS or email. Drivers get the CAFCO delivery app." />

      <div className="flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-3">
          <Field
            label="Name"
            placeholder="Full name"
            value={draft.name}
            onChange={(e) => {
              setDraft({ ...draft, name: e.target.value });
              setErrors({ ...errors, name: undefined });
            }}
            error={errors.name}
          />
          <Field
            label="Mobile or email"
            placeholder="98765 43210"
            value={draft.contact}
            onChange={(e) => {
              setDraft({ ...draft, contact: e.target.value });
              setErrors({ ...errors, contact: undefined });
            }}
            error={errors.contact}
          />
        </div>
        <div className="flex items-end gap-3">
          <SelectField
            className="flex-1"
            label="Role"
            placeholder="Choose a role"
            options={ROLES}
            value={draft.role}
            onChange={(v) => {
              setDraft({ ...draft, role: v as Role });
              setErrors({ ...errors, role: undefined });
            }}
            error={errors.role}
          />
          <button type="button" onClick={add} className="mb-[1px] h-12 rounded-full bg-brand px-6 text-sm font-semibold hover:brightness-95">
            + Add
          </button>
        </div>
        {!isBlank && <p className="text-xs text-cocoa">ⓘ Filled in but forgot to press Add? We’ll add them when you continue.</p>}

        {team.length > 0 && (
          <ul className="mt-1 flex flex-col gap-2">
            {team.map((t) => (
              <li key={t.id} className="flex items-center gap-3 rounded-2xl bg-field px-3 py-2.5">
                <span className="grid size-9 place-items-center rounded-full bg-brand text-xs font-bold">{initials(t.name)}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{t.name}</span>
                  <span className="block truncate text-xs text-cocoa">{t.contact}</span>
                </span>
                <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold">{t.role}</span>
                <button type="button" aria-label={`Remove ${t.name}`} className="px-1 text-cocoa hover:text-espresso" onClick={() => setTeam((x) => x.filter((y) => y.id !== t.id))}>
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
        {team.length === 0 && isBlank && <Notice>Tip: add a Driver to send out your first delivery route.</Notice>}
        {failed && <Notice tone="error">{failed}</Notice>}
      </div>

      <PrimaryButton type="button" loading={loading} onClick={() => next()} className="mt-5">
        Continue to review
      </PrimaryButton>
      <button type="button" onClick={() => next(true)} className="mt-3 w-full text-center text-xs font-semibold text-espresso-2 hover:underline">
        Skip, I’ll invite people later
      </button>
    </OnboardingShell>
  );
}
