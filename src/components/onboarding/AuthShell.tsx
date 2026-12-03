import Image from "next/image";
import Link from "next/link";
import { Logo } from "./Logo";

export type BrandArt = {
  src: string;
  /** Size of the art box in the 620px-wide Figma brand panel. */
  width: number;
  height: number;
  /** Vertical offset from the panel's centre, in Figma px. */
  offsetY?: number;
  /** Optional crop of the image inside its box, as in the Figma layer. */
  crop?: { width: string; height: string; left: string; top: string };
  fit?: "cover" | "contain";
};

export type Brand = {
  art: BrandArt;
  headline: [string, string];
  text: string;
  headlineSize?: number;
};

const PANEL_W = 620;
const PANEL_H = 1008;

function BrandPanel({ brand }: { brand: Brand }) {
  const { art } = brand;
  return (
    <aside
      aria-hidden
      className="brand-gradient relative hidden h-full w-[43%] max-w-[620px] shrink-0 overflow-hidden rounded-[18px] lg:block"
    >
      <div
        className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{
          width: `${(art.width / PANEL_W) * 100}%`,
          aspectRatio: `${art.width} / ${art.height}`,
          top: `calc(50% + ${((art.offsetY ?? 0) / PANEL_H) * 100}%)`,
        }}
      >
        {art.crop ? (
          <div className="absolute inset-0 overflow-hidden">
            <Image
              src={art.src}
              alt=""
              width={art.width}
              height={art.height}
              priority
              className="absolute max-w-none"
              style={{ width: art.crop.width, height: art.crop.height, left: art.crop.left, top: art.crop.top }}
            />
          </div>
        ) : (
          <Image
            src={art.src}
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 40vw, 0px"
            className={art.fit === "contain" ? "object-contain" : "object-cover"}
          />
        )}
      </div>
      <div className="absolute inset-x-0 top-[76.1%] flex flex-col items-center gap-1.5 px-6 text-center">
        <h2
          className="font-extrabold leading-tight text-white"
          style={{ fontSize: `clamp(22px, 2.1vw, ${brand.headlineSize ?? 30}px)` }}
        >
          {brand.headline[0]}
          <br />
          {brand.headline[1]}
        </h2>
        <p className="text-sm text-[#d2d0ca]">{brand.text}</p>
      </div>
    </aside>
  );
}

export function AuthShell({
  brand,
  topRight,
  children,
}: {
  brand: Brand;
  topRight?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-shell p-2 lg:h-dvh lg:min-h-[720px]">
      <div className="flex min-h-[calc(100dvh-16px)] gap-0 lg:h-full lg:min-h-0">
        <main className="relative flex min-h-full flex-1 flex-col overflow-y-auto rounded-[18px] bg-white">
          <header className="flex items-center justify-between gap-4 px-5 pt-4 sm:px-7">
            <Logo />
            <div className="text-right text-xs text-ink sm:text-sm">{topRight}</div>
          </header>

          <div className="flex flex-1 items-center justify-center px-5 py-10">
            <div className="w-full max-w-[464px]">{children}</div>
          </div>

          <footer className="mx-auto flex w-full max-w-[584px] items-center justify-between px-5 pb-[18px] text-xs text-[#323232]">
            <span>© 2026 CAFCO</span>
            <span>
              <Link href="#" className="hover:underline">
                Privacy Policy
              </Link>
              <span className="mx-2">·</span>
              <Link href="#" className="hover:underline">
                Support
              </Link>
            </span>
          </footer>
        </main>
        <BrandPanel brand={brand} />
      </div>
    </div>
  );
}
