"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { cn } from "./cn";

const control =
  "h-12 w-full rounded-lg border bg-white px-[13px] text-sm text-ink shadow-[var(--shadow-field)] outline-none transition " +
  "placeholder:text-placeholder focus:border-brand focus:ring-3 focus:ring-brand/25 disabled:bg-[#f5f5f5]";

type FieldShellProps = {
  label: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  id: string;
  className?: string;
  children: React.ReactNode;
};

function FieldShell({ label, error, hint, optional, id, className, children }: FieldShellProps) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-bold text-label">
        {label}
        {optional && <span className="ml-1 font-normal text-muted">(optional)</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-msg`} role="alert" className="text-xs text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-msg`} className="text-xs text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

type InputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "id"> & {
  ref?: React.Ref<HTMLInputElement>;
  label: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  wrapperClassName?: string;
};

export function TextField({ label, error, hint, optional, wrapperClassName, className, type, ...rest }: InputProps) {
  const id = useId();
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  return (
    <FieldShell label={label} error={error} hint={hint} optional={optional} id={id} className={wrapperClassName}>
      <div className="relative">
        <input
          id={id}
          type={isPassword && show ? "text" : type}
          aria-invalid={!!error || undefined}
          aria-describedby={error || hint ? `${id}-msg` : undefined}
          className={cn(
            control,
            error ? "border-danger" : "border-field-line",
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
            className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted hover:text-ink"
          >
            <EyeIcon off={show} />
          </button>
        )}
      </div>
    </FieldShell>
  );
}

type SelectProps = Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "id"> & {
  label: string;
  placeholder: string;
  options: readonly string[];
  error?: string;
  hint?: string;
  wrapperClassName?: string;
};

export function SelectField({
  label,
  placeholder,
  options,
  error,
  hint,
  wrapperClassName,
  className,
  value,
  ...rest
}: SelectProps) {
  const id = useId();
  return (
    <FieldShell label={label} error={error} hint={hint} id={id} className={wrapperClassName}>
      <div className="relative">
        <select
          id={id}
          value={value}
          aria-invalid={!!error || undefined}
          aria-describedby={error || hint ? `${id}-msg` : undefined}
          className={cn(
            control,
            "appearance-none pr-11",
            error ? "border-danger" : "border-field-line",
            !value && "text-placeholder",
            className,
          )}
          {...rest}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((o) => (
            <option key={o} value={o} className="text-ink">
              {o}
            </option>
          ))}
        </select>
        <Image
          src="/icons/chevron-down.svg"
          alt=""
          width={24}
          height={24}
          className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2"
        />
      </div>
    </FieldShell>
  );
}

function EyeIcon({ off }: { off: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="3" />
      {off && <path d="M3 3l18 18" strokeLinecap="round" />}
    </svg>
  );
}
