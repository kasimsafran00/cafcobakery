"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import { cn } from "@/components/ui/cn";
import { FitViewport } from "@/components/ui/FitViewport";
import { BakeryScene, type SceneProps } from "./BakeryScene";
import { Logo } from "./Logo";

/* ───────────── Layout ───────────── */

export function OnboardingShell({
  scene,
  topRight,
  footer = "legal",
  children,
}: {
  scene: SceneProps;
  topRight?: React.ReactNode;
  footer?: "legal" | "save";
  children: React.ReactNode;
}) {
  return (
    <FitViewport width={1440} height={1024} className="bg-cream">
    <div className="relative min-h-dvh bg-cream lg:h-full lg:min-h-0 lg:overflow-hidden">
      {/* Scene: full-bleed on desktop, short banner on phones */}
      <div className="relative h-[230px] lg:absolute lg:inset-0 lg:h-auto">
        <BakeryScene {...scene} />
        <div className="absolute top-6 left-[42%] hidden items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-[11px] shadow-sm lg:flex">
          <span className="size-1.5 rounded-full bg-[#e4464b]" />
          <span className="font-bold tracking-wider">LIVE PREVIEW</span>
          <span className="text-cocoa">Your bakery builds as you go</span>
        </div>
      </div>

      <main
        className={cn(
          "relative z-10 -mt-6 flex min-h-[calc(100dvh-206px)] flex-col rounded-t-[28px] bg-card px-5 pt-6 pb-6 shadow-[0_-10px_30px_rgba(60,40,20,0.08)]",
          "sm:px-8 lg:absolute lg:top-10 lg:bottom-10 lg:left-10 lg:mt-0 lg:min-h-0 lg:w-[500px] lg:overflow-y-auto lg:rounded-[28px] lg:px-9 lg:pt-10 lg:shadow-[0_30px_60px_rgba(80,50,20,0.18)]",
        )}
      >
        <header className="flex items-center justify-between gap-4">
          <Link href="/" aria-label="CAFCO home">
            <Logo size="sm" />
          </Link>
          <div className="text-right text-xs text-cocoa">{topRight}</div>
        </header>
        <div className="flex-1 pt-7">{children}</div>
        <footer className="mt-8 flex items-center justify-between text-[11px] text-cocoa">
          <span>© 2026 CAFCO</span>
          {footer === "legal" ? (
            <span>
              <Link href="#" className="hover:underline">
                Privacy
              </Link>
              <span className="mx-1.5">·</span>
              <Link href="#" className="hover:underline">
                Support
              </Link>
            </span>
          ) : (
            <Link href="/dashboard" className="font-semibold text-espresso hover:underline">
              Save and finish later
            </Link>
          )}
        </footer>
      </main>
    </div>
    </FitViewport>
  );
}

export function BackLink({ href }: { href: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1.5 text-xs font-semibold text-espresso hover:underline">
      <span aria-hidden>←</span> Back
    </Link>
  );
}

/* ───────────── Headings ───────────── */

export function Heading({ before, accent, after, sub }: { before: string; accent: string; after?: string; sub?: React.ReactNode }) {
  return (
    <div className="mb-6">
      <h1 className="h-display text-[34px] leading-[1.08] text-espresso sm:text-[42px]">
        {before} <span className="text-honey">{accent}</span>
        {after}
      </h1>
      {sub && <p className="mt-2.5 text-sm leading-relaxed text-cocoa">{sub}</p>}
    </div>
  );
}

const STEPS = ["Account", "Bakery", "Products", "Team"] as const;

export function StepPills({ current }: { current: number }) {
  return (
    <>
      <ol className="mb-7 hidden flex-nowrap items-center gap-1 sm:flex" aria-label="Setup progress">
        {STEPS.map((s, i) => {
          const state = i < current ? "done" : i === current ? "current" : "todo";
          return (
            <li key={s} className="flex shrink-0 items-center gap-1" aria-current={state === "current" ? "step" : undefined}>
              {i > 0 && <span className={cn("h-[1.5px] w-3", i <= current ? "bg-espresso" : "bg-field-line")} />}
              <span
                className={cn(
                  "flex items-center gap-1.5 rounded-full py-1 pr-2 pl-1 text-xs",
                  state === "current" && "bg-white font-semibold shadow-sm",
                  state === "done" && "font-semibold",
                  state === "todo" && "text-cocoa",
                )}
              >
                <span
                  className={cn(
                    "grid size-[22px] place-items-center rounded-full text-[10px] font-bold",
                    state === "done" && "bg-espresso text-brand",
                    state === "current" && "bg-brand text-espresso",
                    state === "todo" && "border border-[#d9c9ad] text-cocoa",
                  )}
                >
                  {state === "done" ? <Check /> : i + 1}
                </span>
                {s}
              </span>
            </li>
          );
        })}
      </ol>
      <div className="mb-6 sm:hidden">
        <p className="mb-2 text-right text-xs font-semibold text-cocoa">
          Step {Math.min(current + 1, 4)} of 4
        </p>
        <div className="h-1.5 rounded-full bg-field">
          <div className="h-full rounded-full bg-brand" style={{ width: `${(Math.min(current + 1, 4) / 4) * 100}%` }} />
        </div>
      </div>
    </>
  );
}

export function Check({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={cn("size-3", className)} fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
      <path d="M3.5 8.5l3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ───────────── Fields ───────────── */

const control =
  "h-12 w-full rounded-xl border bg-field px-4 text-sm text-espresso outline-none transition placeholder:text-[#8f7c6c] " +
  "focus:border-brand focus:bg-white focus:ring-3 focus:ring-brand/25";

type InputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "id"> & {
  label: string;
  error?: string;
  /** Friendly note shown under the field, e.g. "Your name is on the signpost →". */
  note?: string;
  optional?: boolean;
  wrapperClassName?: string;
};

export function Field({ label, error, note, optional, wrapperClassName, className, type, ...rest }: InputProps) {
  const id = useId();
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", wrapperClassName)}>
      <label htmlFor={id} className="text-xs font-medium text-espresso-2">
        {label}
        {optional && <span className="font-normal text-cocoa"> (optional)</span>}
      </label>
      <div className="relative">
        <input
          id={id}
          type={isPassword && show ? "text" : type}
          aria-invalid={!!error || undefined}
          aria-describedby={error || note ? `${id}-msg` : undefined}
          className={cn(
            control,
            error ? "border-danger bg-white ring-3 ring-danger/10" : "border-transparent",
            isPassword && "pr-11",
            className,
          )}
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 grid w-11 place-items-center text-cocoa hover:text-espresso"
          >
            <EyeIcon off={show} />
          </button>
        )}
      </div>
      {error ? (
        <p id={`${id}-msg`} role="alert" className="text-xs text-danger">
          {error}
        </p>
      ) : note ? (
        <p id={`${id}-msg`} className="flex items-center gap-1.5 text-xs text-link">
          <span className="size-1 rounded-full bg-link" /> {note}
        </p>
      ) : null}
    </div>
  );
}

export function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder,
  error,
  className,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly string[];
  placeholder: string;
  error?: string;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-xs font-medium text-espresso-2">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error || undefined}
          className={cn(
            control,
            "appearance-none pr-10",
            error ? "border-danger bg-white" : "border-transparent",
            !value && "text-[#8f7c6c]",
          )}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((o) => (
            <option key={o} value={o} className="text-espresso">
              {o}
            </option>
          ))}
        </select>
        <svg className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
          <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      {error && (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function ChoiceChips<T extends string>({
  label,
  options,
  value,
  onChange,
  error,
}: {
  label: string;
  options: readonly T[];
  value: T | "";
  onChange: (v: T) => void;
  error?: string;
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-xs font-medium text-espresso-2">{label}</legend>
      <div className="flex flex-wrap gap-2" role="radiogroup">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={value === o}
            onClick={() => onChange(o)}
            className={cn(
              "h-10 rounded-full border px-4 text-[13px] transition",
              value === o
                ? "border-espresso bg-espresso font-semibold text-white"
                : "border-[#e6d8bf] bg-white hover:border-[#cdb791]",
            )}
          >
            {o}
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}

export function ErrorSummary({ errors, labels }: { errors: Record<string, string | undefined>; labels: Record<string, string> }) {
  const keys = Object.keys(errors).filter((k) => errors[k]);
  if (!keys.length) return null;
  return (
    <div role="alert" className="mb-5 rounded-xl border border-[#f3c2bd] bg-danger-soft px-4 py-3 text-[13px] text-[#8e1c1c]">
      <p className="font-semibold">
        Fix {keys.length === 1 ? "this" : `these ${keys.length}`} to continue:
      </p>
      <p className="mt-0.5">{keys.map((k) => labels[k] ?? k).join(" · ")}</p>
    </div>
  );
}

/* ───────────── Buttons ───────────── */

export function PrimaryButton({
  children,
  loading,
  className,
  type = "submit",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return (
    <button
      type={type}
      disabled={loading || rest.disabled}
      aria-busy={loading || undefined}
      className={cn(
        "flex h-14 w-full items-center justify-between rounded-full bg-espresso pr-2 pl-6 text-[15px] font-semibold text-white shadow-[0_12px_24px_rgba(46,29,19,0.25)] transition hover:bg-[#3b2619] disabled:opacity-60",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
        className,
      )}
      {...rest}
    >
      <span>{children}</span>
      <span className="grid size-10 place-items-center rounded-full bg-brand text-espresso">
        {loading ? <Spinner /> : <span aria-hidden>→</span>}
      </span>
    </button>
  );
}

export function SecondaryButton({ className, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn(
        "h-12 w-full rounded-full border border-[#e2d3b9] bg-white text-sm font-semibold text-espresso transition hover:bg-[#fffaf0]",
        className,
      )}
      {...rest}
    />
  );
}

export function SocialButtons({ onPick }: { onPick: (p: "google" | "apple") => void }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {(["google", "apple"] as const).map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onPick(p)}
          className="flex h-12 items-center justify-center gap-2 rounded-full border border-[#e6d8bf] bg-white text-[12px] font-semibold hover:bg-[#fffaf0] sm:text-[13px]"
        >
          <Image src={`/icons/${p}.svg`} alt="" width={18} height={18} />
          <span className="hidden sm:inline">Continue with</span> {p === "google" ? "Google" : "Apple"}
        </button>
      ))}
    </div>
  );
}

export function Divider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 text-xs text-cocoa">
      <span className="h-px flex-1 bg-field-line" />
      {label}
      <span className="h-px flex-1 bg-field-line" />
    </div>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <svg className={cn("size-4 animate-spin", className)} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function EyeIcon({ off }: { off: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="3" />
      {off && <path d="M3 3l18 18" strokeLinecap="round" />}
    </svg>
  );
}
