"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthShell } from "@/components/onboarding/AuthShell";
import { BRANDS, SETUP_STEPS } from "@/components/onboarding/brands";
import { useGuard } from "@/components/onboarding/useGuard";
import { Button } from "@/components/ui/Button";
import { SelectField, TextField } from "@/components/ui/Field";
import { Alert, FormHeading, StepPills } from "@/components/ui/Feedback";
import * as api from "@/lib/onboarding/api";
import { useOnboarding } from "@/lib/onboarding/store";
import { BUSINESS_TYPES, TEAM_SIZES, type Business } from "@/lib/onboarding/types";
import { businessSchema, validate, type FieldErrors } from "@/lib/onboarding/validation";

const EMPTY: Business = { name: "", type: "", teamSize: "", address: "", city: "", pin: "" };

export default function BusinessPage() {
  const ready = useGuard("account");
  const { state } = useOnboarding();
  if (!ready) return null;
  return <BusinessForm initial={state.business ?? EMPTY} />;
}

function BusinessForm({ initial }: { initial: Business }) {
  const router = useRouter();
  const { update } = useOnboarding();
  const [values, setValues] = useState<Business>(initial);
  const [errors, setErrors] = useState<FieldErrors<Business>>({});
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  const set = (k: keyof Business) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    let v = e.target.value;
    if (k === "pin") v = v.replace(/\D/g, "").slice(0, 6);
    setValues((s) => ({ ...s, [k]: v }));
    setErrors((er) => ({ ...er, [k]: undefined }));
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFailed(false);
    const res = validate(businessSchema, values);
    if (!res.ok) return setErrors(res.errors);
    setLoading(true);
    try {
      await api.saveBusiness();
      update({ business: res.data });
      router.push("/onboarding/products");
    } catch {
      setFailed(true);
      setLoading(false);
    }
  }

  return (
    <AuthShell brand={BRANDS.business} topRight={<span className="tracking-wide">STEP 2 OF 4</span>}>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3">
        <FormHeading title="Tell us about your bakery" subtitle="Add the basic details for your business workspace." />
        <StepPills steps={SETUP_STEPS} current={1} />
        {failed && (
          <Alert tone="error" title="Couldn't save your business details">
            Check your connection and try again.
          </Alert>
        )}
        <TextField
          label="Business / bakery name"
          placeholder="e.g. Sunrise Bakers"
          autoComplete="organization"
          value={values.name}
          onChange={set("name")}
          error={errors.name}
        />
        <div className="grid gap-3 sm:grid-cols-2 sm:gap-3.5">
          <SelectField
            label="Business type"
            placeholder="Choose a type"
            options={BUSINESS_TYPES}
            value={values.type}
            onChange={set("type")}
            error={errors.type}
          />
          <SelectField
            label="Number of employees"
            placeholder="Choose a range"
            options={TEAM_SIZES}
            value={values.teamSize}
            onChange={set("teamSize")}
            error={errors.teamSize}
          />
        </div>
        <TextField
          label="Business address"
          placeholder="Building, street and area"
          autoComplete="street-address"
          value={values.address}
          onChange={set("address")}
          error={errors.address}
        />
        <div className="grid gap-3 sm:grid-cols-2 sm:gap-3.5">
          <TextField
            label="City / district"
            placeholder="e.g. Kozhikode"
            autoComplete="address-level2"
            value={values.city}
            onChange={set("city")}
            error={errors.city}
          />
          <TextField
            label="PIN code"
            placeholder="6-digit PIN"
            inputMode="numeric"
            autoComplete="postal-code"
            value={values.pin}
            onChange={set("pin")}
            error={errors.pin}
          />
        </div>
        <Button type="submit" fullWidth arrow loading={loading}>
          Continue
        </Button>
      </form>
    </AuthShell>
  );
}
