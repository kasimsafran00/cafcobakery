import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/app/icons";
import { NAV } from "@/components/app/nav";

const SECTIONS = NAV.filter((n) => n.blurb);

export function generateStaticParams() {
  return SECTIONS.map((n) => ({ section: n.href.slice(1) }));
}

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const item = SECTIONS.find((n) => n.href === `/${section}`);
  if (!item) notFound();
  return (
    <div className="px-5 py-8 sm:px-10 lg:py-10">
      <h1 className="text-[26px] font-bold text-ink">{item.label}</h1>
      <div className="mt-8 grid max-w-xl place-items-center rounded-[24px] border border-line bg-white px-8 py-14 text-center">
        <span className="grid size-14 place-items-center rounded-2xl bg-brand-soft">
          <Icon name={item.icon} className="size-7 text-ink" />
        </span>
        <h2 className="mt-5 text-lg font-bold text-ink">{item.label} is next in the build</h2>
        <p className="mt-2 text-sm text-muted">{item.blurb}</p>
        <Link href="/dashboard" className="mt-6 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-ink">
          Back to overview
        </Link>
      </div>
    </div>
  );
}
