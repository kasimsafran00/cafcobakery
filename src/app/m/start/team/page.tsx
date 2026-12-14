"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/components/ui/cn";
import { Avatar, Icon, Sheet } from "@/components/mobile/ui";
import { ROLES, StepShell, inputBox, inputText, useOnboard, type Member } from "@/components/mobile/onboard";

const initials = (n: string) => n.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
const TINT = ["#FFE9A8", "#E5F5EC", "#E9EEFF", "#F2EAFD", "#FDEDE3"];

/** Step 4: add the people who bill, pack and deliver (optional). */
export default function Team() {
  const router = useRouter();
  const { data, save, ready } = useOnboard();
  const [team, setTeam] = useState<Member[]>([]);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Member>({ name: "", phone: "", role: "Sales" });
  useEffect(() => { if (ready) setTeam(data.team); }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  const done = (t: Member[]) => { save({ team: t }); router.push("/m/start/ready"); };
  const ok = draft.name.trim().length >= 2 && draft.phone.replace(/\D/g, "").length === 10;
  const add = () => { setTeam((t) => [...t, { ...draft, name: draft.name.trim(), phone: draft.phone.replace(/\D/g, "") }]); setDraft({ name: "", phone: "", role: draft.role }); setOpen(false); };

  return (
    <StepShell step={4} back="/m/start/products" title="Who works with you?" sub="Add your staff now, or later from Account. They get an SMS invite."
      skip={() => done([])} cta={team.length ? `Invite ${team.length} ${team.length > 1 ? "people" : "person"}` : "I'll do this later"} onNext={() => done(team)}>
      <div className="space-y-2.5">
        <div className="flex items-center gap-3 rounded-[22px] border border-[#ECE8E0] bg-white p-3">
          <Avatar initials={initials(data.name || "You")} bg="#22252A" fg="#FAC02E" size={44} />
          <span className="flex-1"><span className="block text-[14.5px] font-bold">{data.name || "You"}</span><span className="block text-[12px] font-semibold text-[#4A4E57]">Owner · full access</span></span>
        </div>
        {team.map((m, n) => (
          <div key={n} className="m-in flex items-center gap-3 rounded-[22px] border border-[#ECE8E0] bg-white p-3">
            <Avatar initials={initials(m.name)} bg={TINT[n % TINT.length]} size={44} />
            <span className="min-w-0 flex-1"><span className="block truncate text-[14.5px] font-bold">{m.name}</span><span className="block text-[12px] font-semibold text-[#4A4E57]">{m.role} · +91 {m.phone.slice(0, 5)} {m.phone.slice(5)}</span></span>
            <button type="button" aria-label={`Remove ${m.name}`} onClick={() => setTeam((t) => t.filter((_, i) => i !== n))}
              className="m-press grid size-9 place-items-center rounded-full bg-[#F7F5F1] text-[#4A4E57]"><Icon name="x" size={15} stroke={2.2} /></button>
          </div>
        ))}
        <button type="button" onClick={() => setOpen(true)}
          className="m-press flex w-full items-center gap-3 rounded-[22px] border border-dashed border-[#CFC8B8] bg-white/60 p-3 text-left">
          <span className="grid size-11 place-items-center rounded-full bg-[#FAC02E] text-[#171A1F]"><Icon name="plus" size={19} stroke={2.4} /></span>
          <span className="text-[14.5px] font-bold">Add a person</span>
        </button>
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        {([["receipt", "Sales & Billing", "Make bills"], ["box", "Stock", "Update stock"], ["truck", "Driver", "Deliver orders"]] as const).map(([i, a, b]) => (
          <div key={a} className="rounded-[18px] bg-[#F7F5F1] p-2.5">
            <Icon name={i} size={18} className="mx-auto text-[#9E6105]" />
            <p className="mt-1.5 text-[12px] font-bold">{a}</p><p className="text-[11px] font-semibold text-[#4A4E57]">{b}</p>
          </div>
        ))}
      </div>

      <Sheet open={open} onClose={() => setOpen(false)} title="Add a person" sub="They'll get an SMS to join your bakery.">
        <label className="block space-y-1.5">
          <span className="text-[12.5px] font-semibold text-[#4A4E57]">Name</span>
          <span className={inputBox}><input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Rahul M" className={inputText} /></span>
        </label>
        <label className="block space-y-1.5">
          <span className="text-[12.5px] font-semibold text-[#4A4E57]">Mobile number</span>
          <span className={inputBox}><span className="border-r border-[#ECE8E0] pr-3 text-[15px] font-semibold">+91</span>
            <input value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value.replace(/[^\d ]/g, "").slice(0, 11) })} placeholder="98470 12002" inputMode="numeric" className={inputText} /></span>
        </label>
        <div className="space-y-2">
          <p className="text-[12.5px] font-semibold text-[#4A4E57]">Role</p>
          <div className="flex flex-wrap gap-2">
            {ROLES.map((r) => (
              <button key={r} type="button" aria-pressed={draft.role === r} onClick={() => setDraft({ ...draft, role: r })}
                className={cn("m-press rounded-full px-3.5 py-2.5 text-[13px] font-semibold", draft.role === r ? "bg-[#22252A] text-white" : "border border-[#ECE8E0] bg-white")}>{r}</button>
            ))}
          </div>
        </div>
        <button type="button" disabled={!ok} onClick={add}
          className="m-press flex w-full items-center justify-center gap-2 rounded-full bg-[#FAC02E] py-4 text-[15px] font-semibold text-[#171A1F] disabled:opacity-50">
          <Icon name="plus" size={17} stroke={2.4} />Add to team
        </button>
      </Sheet>
    </StepShell>
  );
}
