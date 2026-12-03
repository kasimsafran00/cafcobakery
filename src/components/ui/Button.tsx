import Image from "next/image";
import { cn } from "./cn";

type Variant = "primary" | "secondary" | "outline" | "social" | "link";
type Size = "sm" | "md" | "lg";

const base =
  "relative inline-flex items-center justify-center gap-2 rounded-lg font-semibold whitespace-nowrap transition " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-ink " +
  "disabled:cursor-not-allowed disabled:opacity-55";

const variants: Record<Variant, string> = {
  primary: "bg-brand text-ink-2 font-bold shadow-[var(--shadow-btn-inset)] hover:brightness-[0.97] active:brightness-95",
  secondary: "border border-brand bg-white text-ink font-bold hover:bg-brand-soft/50",
  outline: "border border-[#d6d9de] bg-white text-ink hover:bg-[#f7f7f8]",
  social: "border border-field-line bg-white text-ink drop-shadow-[0px_4px_4px_rgba(92,92,92,0.1)] hover:bg-[#fafafa]",
  link: "h-auto px-0 text-brand-ink hover:underline",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-[13px]",
  md: "h-12 px-5 text-sm",
  lg: "h-[52px] px-5 text-[15px]",
};

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  fullWidth?: boolean;
  /** Shows a trailing → like the Figma primary actions. */
  arrow?: boolean;
  icon?: string;
};

export function Button({
  variant = "primary",
  size = "lg",
  loading,
  fullWidth,
  arrow,
  icon,
  className,
  children,
  disabled,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(base, variants[variant], variant !== "link" && sizes[size], fullWidth && "w-full", className)}
      {...rest}
    >
      {loading ? (
        <Spinner />
      ) : icon ? (
        <Image src={icon} alt="" width={variant === "social" ? 24 : 20} height={variant === "social" ? 24 : 20} />
      ) : null}
      <span>{children}</span>
      {arrow && !loading && <span aria-hidden>→</span>}
    </button>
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
