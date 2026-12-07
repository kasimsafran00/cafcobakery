"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  BackLink,
  ChoiceChips,
  ErrorSummary,
  Field,
  Heading,
  OnboardingShell,
  PrimaryButton,
  StepPills,
} from "@/components/onboarding/kit";
import { Notice } from "@/components/onboarding/Notice";
import { useGuard } from "@/components/onboarding/useGuard";
import * as api from "@/lib/onboarding/api";
import { useOnboarding } from "@/lib/onboarding/store";
import { BAKERY_KINDS, type BakeryKind } from "@/lib/onboarding/types";
import { businessSchema, validate, type FieldErrors } from "@/lib/onboarding/validation";

type Values = { name: string; kind: BakeryKind | ""; city: string; pin: string; gstin: string };
const LABELS = { name: "Bakery name", kind: "Kind of bakery", city: "City / district", pin: "PIN code", gstin: "GSTIN" };

export default function BusinessPage() {
  const ready = useGuard("verified");
  const router = useRouter();
  const { state, update } = useOnboarding();
  const b = state.business;
  const [values, setValues] = useState<Values>({
    name: b?.name ?? "",
    kind: b?.kind ?? "",
    city: b?.city ?? "",
    pin: b?.pin ?? "",
    gstin: b?.gstin ?? "",
  });
  const [errors, setErrors] = useState<FieldErrors<Values>>({});
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  if (!ready) return null;

  const setValue = <K extends keyof Values>(k: K, v: Values[K]) => {
    setValues((s) => ({ ...s, [k]: v }));
    setErrors((er) => ({ ...er, [k]: undefined }));
  };
  const set = (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement>) => setValue(k, e.target.value as never);
  const check = (k: keyof Values) => () => {
    if (!values[k]) return;
    const res = validate(businessSchema, values);
    if (!res.ok && res.errors[k]) setErrors((er) => ({ ...er, [k]: res.errors[k] }));
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = validate(businessSchema, values);
    if (!res.ok) return setErrors(res.errors);
    setLoading(true);
    setFailed(null);
    try {
      await api.saveBusiness(res.data);
      update({ business: res.data });
      router.push("/onboarding/products");
    } catch (err) {
      setLoading(false);
      setFailed(api.errorText(err));
    }
  }

  const name = values.name.trim();
  const address = [values.city.trim(), values.pin.trim()].filter(Boolean).join(" · ");

  return (
    <OnboardingShell
      footer="save"
      scene={{
        mode: "shop",
        signName: name.length >= 2 ? name : null,
        address: address || null,
        caption: name
          ? { title: "That’s your name on the sign.", text: "Your bakery details go up as you type." }
          : { title: "Your shop is going up.", text: "Type your bakery’s name and watch the sign change." },
      }}
      topRight={<BackLink href="/onboarding/verify" />}
    >
      <StepPills current={1} />
      <Heading before="Name your" accent="bakery." sub="It goes on your sign, your invoices and every delivery slip." />
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <ErrorSummary errors={errors} labels={LABELS} />
        {failed && <Notice tone="error">{failed}</Notice>}
        <Field
          label="Bakery name"
          placeholder="e.g. Sunrise Bakers"
          autoComplete="organization"
          value={values.name}
          onChange={set("name")}
          onBlur={check("name")}
          error={errors.name}
          note={name.length >= 2 ? "Look up, it’s already on your sign →" : undefined}
        />
        <ChoiceChips label="What kind of bakery?" options={BAKERY_KINDS} value={values.kind} onChange={(v) => setValue("kind", v)} error={errors.kind} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="City / district" placeholder="Kozhikode" value={values.city} onChange={set("city")} onBlur={check("city")} error={errors.city} />
          <Field
            label="PIN code"
            placeholder="673001"
            inputMode="numeric"
            maxLength={6}
            value={values.pin}
            onChange={set("pin")}
            onBlur={check("pin")}
            error={errors.pin}
          />
        </div>
        <Field
          label="GSTIN"
          optional
          placeholder="Add now or later in Settings"
          value={values.gstin}
          onChange={set("gstin")}
          onBlur={check("gstin")}
          error={errors.gstin}
        />
        <PrimaryButton loading={loading} className="mt-1">
          Continue
        </PrimaryButton>
      </form>
    </OnboardingShell>
  );
}
