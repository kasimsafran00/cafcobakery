"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ASPECT, ShopArt, fit } from "@/components/mobile/scene";
import { ART_SPACE, CITIES, Chip, SUPPLY, StepShell, field, fieldText, label, useOnboard } from "@/components/mobile/onboard";

/** Step 2: business name, what they supply and city. The shop sign shows the name live. */
export default function Business() {
  const router = useRouter();
  const { data, save, ready } = useOnboard();
  const [bakery, setBakery] = useState("");
  const [kind, setKind] = useState("");
  const [city, setCity] = useState("");
  useEffect(() => { if (ready) { setBakery(data.bakery); setKind(data.kind); setCity(data.city); } }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  const ok = bakery.trim().length >= 2 && kind && city;

  return (
    <StepShell step={2} back="/m/start/account" title="Your business details" sub="Shops see this name on every bill and reminder."
      art={<ShopArt name={bakery.trim() || "Your business"} open={false} width={fit(170, ASPECT.shop, ART_SPACE)} />}
      cta="Continue" disabled={!ok} onNext={() => { save({ bakery: bakery.trim(), kind, city }); router.push("/m/start/items"); }}>
      <label className="block"><span className={label}>Business name</span>
        <span className={field}><input value={bakery} onChange={(e) => setBakery(e.target.value)} placeholder="Sunrise Wholesale" autoComplete="organization" className={fieldText} /></span>
      </label>
      <div><p className={label}>What do you supply to shops?</p>
        <div className="flex flex-wrap gap-2">{SUPPLY.map((k) => <Chip key={k} on={kind === k} onClick={() => setKind(k)}>{k}</Chip>)}</div>
      </div>
      <div><p className={label}>City</p>
        <div className="flex flex-wrap gap-2">{CITIES.map((c) => <Chip key={c} on={city === c} onClick={() => setCity(c)}>{c}</Chip>)}</div>
      </div>
    </StepShell>
  );
}
