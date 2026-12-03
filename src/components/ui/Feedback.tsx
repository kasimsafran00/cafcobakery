import { cn } from "./cn";

type Tone = "brand" | "neutral" | "success" | "warning" | "danger";

const chipTones: Record<Tone, string> = {
  brand: "bg-brand-soft text-ink",
  neutral: "bg-[#f1f2f4] text-[#4a4d52]",
  success: "bg-[#e6f4ec] text-success",
  warning: "bg-[#fff1d6] text-[#8a5a00]",
  danger: "bg-danger-soft text-danger",
};

/** Small status label: role badges, Overdue / Due / Paid, etc. */
export function Chip({ tone = "brand", className, children }: { tone?: Tone; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn("inline-flex items-center rounded-md px-[9px] py-[3px] text-[11px] font-semibold", chipTones[tone], className)}>
      {children}
    </span>
  );
}

const alertTones = {
  error: "border-[#f3c2bd] bg-danger-soft text-[#8e1c1c]",
  info: "border-[#f0dfa8] bg-[#fffaea] text-[#5c4300]",
  success: "border-[#bfe3cd] bg-[#eef8f2] text-success",
};

export function Alert({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: keyof typeof alertTones;
  title?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("rounded-lg border px-3.5 py-2.5 text-[13px]", alertTones[tone], className)}>
      {title && <p className="font-semibold">{title}</p>}
      {children && <div className={cn(title && "mt-0.5")}>{children}</div>}
    </div>
  );
}

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("rounded-xl border border-card-line bg-white px-4 py-3", className)}>{children}</div>;
}

/** Onboarding progress pills: 1 Account · 2 Business · 3 Products · 4 Team. */
export function StepPills({ steps, current }: { steps: readonly string[]; current: number }) {
  return (
    <ol className="flex flex-wrap items-center justify-center gap-2" aria-label="Setup progress">
      {steps.map((s, i) => {
        const state = i === current ? "current" : i < current ? "done" : "todo";
        return (
          <li
            key={s}
            aria-current={state === "current" ? "step" : undefined}
            className={cn(
              "rounded-2xl border px-[9px] py-1.5 text-[11px] font-bold",
              state === "current" && "border-brand bg-brand-soft text-ink",
              state === "done" && "border-line bg-white text-ink",
              state === "todo" && "border-line bg-white text-muted",
            )}
          >
            {state === "done" ? "✓" : i + 1}&nbsp;&nbsp;{s}
          </li>
        );
      })}
    </ol>
  );
}

export function FormHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="flex flex-col gap-[5px] text-center">
      <h1 className="text-[28px] leading-tight font-bold text-ink sm:text-[32px]">{title}</h1>
      {subtitle && <p className="text-base text-body">{subtitle}</p>}
    </div>
  );
}

export function Divider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 text-xs text-[#373737]">
      <span className="h-px flex-1 bg-line" />
      {label}
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}
