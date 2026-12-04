import Image from "next/image";
import { cn } from "@/components/ui/cn";

/** CAFCO logo lockup: cropped wheat-C mark + Jaro wordmark, as in the Figma file. */
export function Logo({ size = "md", tone = "dark" }: { size?: "sm" | "md" | number; tone?: "dark" | "light" }) {
  const s = typeof size === "number" ? size : size === "sm" ? 0.62 : 1;
  return (
    <div className="flex items-center" aria-label="CAFCO">
      <div className="relative shrink-0 overflow-hidden" style={{ height: 61.79 * s, width: 45.05 * s, marginRight: -3.86 * s }}>
        <Image
          src="/cafco-mark.png"
          alt=""
          width={66}
          height={62}
          priority
          className="absolute top-[-0.04%] left-[-20%] h-[100.08%] w-[145.71%] max-w-none"
        />
      </div>
      <span
        className={cn("font-wordmark leading-none", tone === "dark" ? "text-black" : "text-white")}
        style={{ fontSize: 33.47 * s }}
      >
        CAFCO
      </span>
    </div>
  );
}
