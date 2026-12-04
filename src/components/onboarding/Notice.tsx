import { cn } from "@/components/ui/cn";

export function Notice({ tone = "info", children, className }: { tone?: "info" | "error" | "success"; children: React.ReactNode; className?: string }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-xl border px-4 py-3 text-[13px]",
        tone === "error" && "border-[#f3c2bd] bg-danger-soft text-[#8e1c1c]",
        tone === "info" && "border-[#f0dfa8] bg-[#fff6dc] text-[#5c4300]",
        tone === "success" && "border-[#bfe3cd] bg-[#eaf6ef] text-success",
        className,
      )}
    >
      {children}
    </div>
  );
}
