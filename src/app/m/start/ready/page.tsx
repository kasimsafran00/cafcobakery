"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon, type IconName } from "@/components/mobile/ui";
import { useMobile } from "@/components/mobile/store";
import { ShopSign, useOnboard } from "@/components/mobile/onboard";

/** Finish: the shop sign flips to OPEN, a short summary, then into the app. */
export default function Ready() {
  const router = useRouter();
  const { toast } = useMobile();
  const { data, save } = useOnboard();
  const [open, setOpen] = useState(false);
  useEffect(() => { const t = setTimeout(() => setOpen(true), 700); return () => clearTimeout(t); }, []);
  const rows: [IconName, string, string, string][] = [
    ["wheat", "Bakery", data.bakery || "Your bakery", "/m/start/bakery"],
    ["box", "Products", data.products.length ? `${data.products.length} items with prices` : "Add later", "/m/start/products"],
    ["users", "Team", data.team.length ? `${data.team.length} invited` : "Just you for now", "/m/start/team"],
  ];
  const first = (data.name || "").split(" ")[0];

  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden px-5 pt-[max(70px,calc(env(safe-area-inset-top)+40px))] pb-[max(28px,env(safe-area-inset-bottom))] md:min-h-[912px]">
      <div aria-hidden className="absolute inset-x-0 top-0 h-[430px] rounded-b-[40px] bg-[linear-gradient(180deg,#FFD45C,#FFE9A6)]">
        {Array.from({ length: 14 }).map((_, n) => (
          <span key={n} className="m-confetti absolute top-0 h-3 w-1.5 rounded-sm"
            style={{ left: `${(n * 37) % 100}%`, background: ["#22252A", "#FFFFFF", "#1A8547", "#B5532A"][n % 4], animationDelay: `${0.6 + (n % 7) * 0.12}s` }} />
        ))}
      </div>
      <div className="m-in relative flex-1 space-y-5">
        <div>
          <p className="text-[14px] font-bold text-[#4F3F12]">All set{first ? `, ${first}` : ""}!</p>
          <h1 className="mt-1 text-[32px] leading-[1.1] font-bold tracking-[-0.02em] text-[#171A1F]">Your bakery is<br />open on CAFCO</h1>
        </div>
        <ShopSign name={data.bakery || "Your bakery"} kind={data.kind} city={data.city} open={open} className="m-sign shadow-[0_18px_40px_rgba(153,97,0,0.2)]" />
        <div className="rounded-[28px] border border-[#ECE8E0] bg-white p-2">
          {rows.map(([i, a, b, href]) => (
            <button key={a} type="button" onClick={() => router.push(href)} className="m-press flex w-full items-center gap-3 rounded-[20px] p-2.5 text-left">
              <span className="grid size-10 place-items-center rounded-[14px] bg-[#FFF6DC] text-[#9E6105]"><Icon name={i} size={19} /></span>
              <span className="min-w-0 flex-1"><span className="block text-[12px] font-semibold text-[#4A4E57]">{a}</span><span className="block truncate text-[14.5px] font-bold">{b}</span></span>
              <span className="text-[12.5px] font-bold text-[#9E6105]">Edit</span>
            </button>
          ))}
        </div>
        <p className="text-[13px] font-semibold text-[#4A4E57]">Next: make your first bill from the yellow + button.</p>
      </div>
      <button type="button" onClick={() => { save({ done: true }); toast(`Welcome to CAFCO${data.bakery ? `, ${data.bakery}` : ""}`); router.replace("/m"); }}
        className="m-press relative mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#22252A] py-4 text-[15px] font-semibold text-white">
        Open my bakery<Icon name="next" size={17} stroke={2.4} className="text-[#FAC02E]" />
      </button>
    </main>
  );
}
