"use client";

import { useState } from "react";
import { Confirm, useDone } from "@/components/app/dialogs";
import { Icon } from "@/components/app/icons";
import { Bar, Btn, Card, CardHead, FormError, Screen, Split, Status, SwitchRow, Foot, TextLink, Who, useToast } from "@/components/app/kit";
import { usePrefs } from "@/lib/profile/prefs";

const DEVICES = [["Your phone", "10 minutes ago"], ["Office computer", "Feroke, 20 Dec"]] as const;

/** Change password (Figma 1568:10794). */
export default function ChangePassword() {
  const say = useToast();
  const { prefs, set } = usePrefs();
  const [now, setNow] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState("");
  const [out, setOut] = useState<string[]>([]);
  const [all, setAll] = useState(false);
  const { finish, dialog } = useDone("/profile", "Back to Profile");
  const rules: [string, boolean][] = [["8 letters or more", next.length >= 8], ["One big letter", /[A-Z]/.test(next)], ["One number", /\d/.test(next)], ["Not the same as before", !!next && next !== now]];
  const good = rules.filter((r) => r[1]).length;
  const word = !next ? "Type a new password" : good === 4 ? "Strong password" : good === 3 ? "Almost there" : "Too easy to guess";
  const left = DEVICES.filter(([d]) => !out.includes(d));

  return (
    <Screen
      title="Change password"
      sub="Keep your account safe"
      back="/profile"
      onSubmit={() => {
        if (!now) return setError("Write your password now.");
        if (good < 4) return setError("The new password still needs the points below.");
        if (next !== again) return setError("The two new passwords are not the same.");
        finish("Password changed", "Use the new one the next time you sign in.");
      }}
    >
      <Split>
        <Card className="ui-scroll">
          <CardHead title="New password" />
          <div className="mt-4 flex max-w-[460px] flex-col gap-4">
            <Secret label="Password now" value={now} onChange={setNow} auto="current-password" />
            <Secret label="New password" value={next} onChange={setNext} auto="new-password" />
            <Secret label="New password again" value={again} onChange={setAgain} auto="new-password" />
            <div>
              <Bar value={good * 25} color={good === 4 ? "#1f9254" : good === 3 ? "#fac02e" : "#d23b25"} />
              <p className="mt-2 text-[15px] font-semibold">{word}</p>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">{rules.map(([r, ok]) => <li key={r} className="flex items-center gap-2.5 text-[15px]"><span className={`grid size-[18px] place-items-center rounded-full ${ok ? "bg-[#fac02e]" : "bg-[#e4e1d9]"}`}>{ok && <Icon name="check" className="size-2.5" />}</span>{r}</li>)}</ul>
            <FormError>{error}</FormError>
            <div className="mt-3 flex flex-wrap items-center gap-6"><Btn type="submit" className="h-11 px-7">Save password</Btn><TextLink href="/profile">Cancel</TextLink><TextLink onClick={() => say(`We sent a link to ${prefs.email}`)}>I forgot my password</TextLink></div>
          </div>
        </Card>
        <Card tone="dark" className="ui-scroll">
          <CardHead title="Signed in on" sub={left.length ? `${left.length + 1} devices use your account` : "Only this computer"} />
          <ul className="mt-2 flex flex-col divide-y divide-[#33363b]">
            <li className="py-4"><Who title="This computer" sub="Kozhikode, now" right={<Status tone="green">You</Status>} /></li>
            {left.map(([d, w]) => <li key={d} className="py-4"><Who title={d} sub={w} right={<TextLink tone="yellow" onClick={() => { setOut([...out, d]); say(`${d} signed out`); }} aria-label={`Sign out ${d}`}>Sign out</TextLink>} /></li>)}
          </ul>
          <div className="mt-4 rounded-[16px] bg-[#2a2c31] p-4"><SwitchRow title="Ask for a phone code" sub="Each time someone signs in" on={prefs.codeOnPhone} onChange={(v) => set({ codeOnPhone: v })} /></div>
          <Foot><Btn tone="yellow" disabled={!left.length} onClick={() => setAll(true)}>Sign out everywhere else</Btn></Foot>
        </Card>
      </Split>
      <Confirm open={all} onClose={() => setAll(false)} title="Sign out everywhere else?" text="Your phone and other computers will need your password again." yes="Yes, sign them out" no="Not now" onYes={() => { setOut(DEVICES.map((d) => d[0])); say("Signed out everywhere else"); }} />
      {dialog}
    </Screen>
  );
}

function Secret({ label, value, onChange, auto }: { label: string; value: string; onChange: (v: string) => void; auto: string }) {
  const [show, setShow] = useState(false);
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[15px] font-medium">{label}</span>
      <span className="ui-input">
        <input type={show ? "text" : "password"} autoComplete={auto} value={value} onChange={(e) => onChange(e.target.value)} />
        <button type="button" aria-label={show ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`} aria-pressed={show} onClick={() => setShow(!show)} className={show ? "" : "text-[#8a8c91]"}><Icon name="eye" className="size-[18px]" /></button>
      </span>
    </label>
  );
}
