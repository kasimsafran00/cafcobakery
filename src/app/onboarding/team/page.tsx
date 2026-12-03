"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useRef, useState } from "react";
import { AuthShell } from "@/components/onboarding/AuthShell";
import { BRANDS, SETUP_STEPS } from "@/components/onboarding/brands";
import { useGuard } from "@/components/onboarding/useGuard";
import { Button } from "@/components/ui/Button";
import { SelectField, TextField } from "@/components/ui/Field";
import { Alert, Chip, FormHeading, StepPills } from "@/components/ui/Feedback";
import { useOnboarding } from "@/lib/onboarding/store";
import { ROLES, type Employee } from "@/lib/onboarding/types";
import { employeeSchema, normaliseContact, validate, type FieldErrors } from "@/lib/onboarding/validation";

type Values = { name: string; contact: string; role: string };
const EMPTY: Values = { name: "", contact: "", role: "" };

export default function TeamPage() {
  const ready = useGuard("products");
  if (!ready) return null;
  return (
    <Suspense>
      <TeamForm />
    </Suspense>
  );
}

function TeamForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { state, update } = useOnboarding();
  const nameRef = useRef<HTMLInputElement>(null);

  const editing = state.team.find((e) => e.id === params.get("edit")) ?? null;
  const [editingId, setEditingId] = useState<string | null>(editing?.id ?? null);
  const [values, setValues] = useState<Values>(
    editing ? { name: editing.name, contact: editing.contact, role: editing.role } : EMPTY,
  );
  const [errors, setErrors] = useState<FieldErrors<Values>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState<string | null>(null);

  const team = state.team;
  const isBlank = !values.name.trim() && !values.contact.trim() && !values.role;

  const set = (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: undefined }));
    setFormError(null);
    setJustAdded(null);
  };

  /** Validates the form and adds/updates the employee. Returns the new team, or null if invalid. */
  function commit(): Employee[] | null {
    const res = validate(employeeSchema, values);
    if (!res.ok) {
      setErrors(res.errors);
      return null;
    }
    const contact = normaliseContact(res.data.contact);
    const dup = team.find((e) => e.contact === contact && e.id !== editingId);
    if (dup) {
      setErrors({ contact: `${dup.name} already uses this contact` });
      return null;
    }
    if (state.account && contact === state.account.contact) {
      setErrors({ contact: "This is your owner login. Add a different contact for the employee." });
      return null;
    }
    const next: Employee[] = editingId
      ? team.map((e) => (e.id === editingId ? { ...e, ...res.data, contact } : e))
      : [...team, { id: crypto.randomUUID(), ...res.data, contact, status: "draft" }];
    update({ team: next });
    return next;
  }

  function onAddAnother() {
    const next = commit();
    if (!next) return;
    setJustAdded(`${values.name.trim()} ${editingId ? "updated" : "added"}. Add the next person.`);
    setValues(EMPTY);
    setEditingId(null);
    router.replace("/onboarding/team");
    nameRef.current?.focus();
  }

  function onReview(e: React.FormEvent) {
    e.preventDefault();
    if (isBlank && !editingId) {
      if (team.length === 0) {
        setFormError("Add at least one employee to review, or choose “Skip for now”.");
        return;
      }
      router.push("/onboarding/team/review");
      return;
    }
    if (commit()) router.push("/onboarding/team/review");
  }

  function onSkip() {
    update({
      team: team.map((e) => ({ ...e, status: "saved" })),
      teamDone: team.length ? "saved" : "skipped",
    });
    router.push("/onboarding/complete");
  }

  return (
    <AuthShell brand={BRANDS.team} topRight={<span className="tracking-wide">STEP 4 OF 4</span>}>
      <form onSubmit={onReview} noValidate className="flex flex-col gap-3">
        <FormHeading title="Add your team" subtitle="Enter employee details. Add more people, then review." />
        <StepPills steps={SETUP_STEPS} current={3} />

        {team.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted" aria-live="polite">
            <span className="font-semibold text-ink">
              {team.length} added:
            </span>
            {team.map((e) => (
              <Chip key={e.id} tone={e.id === editingId ? "warning" : "brand"}>
                {e.name} · {e.role}
              </Chip>
            ))}
          </div>
        )}
        {justAdded && <Alert tone="success">{justAdded}</Alert>}
        {formError && <Alert tone="error">{formError}</Alert>}

        <TextField
          ref={nameRef}
          label="Employee name"
          placeholder="Enter full name"
          value={values.name}
          onChange={set("name")}
          error={errors.name}
        />
        <TextField
          label="Contact details"
          placeholder="Enter email address or mobile number"
          hint="We'll send their invitation here."
          value={values.contact}
          onChange={set("contact")}
          error={errors.contact}
        />
        <SelectField
          label="Assign role"
          placeholder="Select a role"
          options={ROLES}
          value={values.role}
          onChange={set("role")}
          error={errors.role}
        />
        <button
          type="button"
          onClick={onAddAnother}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-brand bg-white text-sm font-semibold text-brand-ink transition hover:bg-brand-soft/50"
        >
          <Image src="/icons/plus.svg" alt="" width={20} height={20} />
          {editingId ? "Save and add another" : "Add another employee"}
        </button>
        <Button type="submit" fullWidth arrow>
          {editingId ? "Save and review" : "Review employees"}
        </Button>
        <div className="flex items-center justify-between gap-4">
          <p className="text-[11px] text-muted">Review your employee details on the next screen.</p>
          <Button variant="link" className="text-xs" onClick={onSkip}>
            Skip for now
          </Button>
        </div>
      </form>
    </AuthShell>
  );
}
