"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon, type IconName } from "@/components/mobile/ui";
import { useMobile } from "@/components/mobile/store";
import { ASPECT, EveningScene, ShopArt, VanArt, fit } from "@/components/mobile/scene";
import { Cta, useOnboard } from "@/components/mobile/onboard";

const TOP = "clamp(250px, calc(100dvh - 552px), 360px)";

/** Finish: the shop opens and the van heads out, a short summary, then into the app. */
export default function Ready() {
  const router = useRouter();
  const { toast } = useMobile();
  const { data, save } = useOnboard();
  const [open, setOpen] = useState(false);
  useEffect(() => { const t = setTimeout(() => setOpen(true), 700); return () => clearTimeout(t); }, []);
  const rows: [IconName, string, string, string][] = [
    ["wheat", "Business", data.bakery || "Your business", "/m/start/business"],
    ["box", "Items", data.items.length ? `${data.items.length} items with rates` : "Add later", "/m/start/items"],
    ["users", "Team", data.team.length ? `${data.team.length} invited` : "Just you for now", "/m/start/team"],
  ];
  const first = (data.name || "").split(" ")[0];

  return (
    <main className="relative h-dvh overflow-hidden md:h-[912px]">
      <EveningScene ground={TOP} moon="left-8 top-[96px] size-[54px]">
        <ShopArt name={data.bakery || "Your business"} open={open} width={fit(230, ASPECT.shop, `${TOP} - 80px`)} className="!left-[44%]" />
        <VanArt label={(data.bakery || "CAFCO").split(" ")[0]} width={120} className="!left-[82%]" />
      </EveningScene>
      <div className="m-in absolute inset-x-3 bottom-3 z-10 flex flex-col rounded-[40px] bg-white" style={{ top: TOP }}>
        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-6 pt-8 pb-3">
          <p className="text-center text-[14px] font-bold text-[#9E6105]">You&apos;re all set{first ? `, ${first}` : ""}!</p>
          <h1 className="mt-1 text-center text-[26px] leading-tight font-bold tracking-[-0.02em] text-[#171A1F]">Ready to take your first order</h1>
          <div className="mt-5 rounded-[24px] bg-[#F5F3EF] p-1.5">
            {rows.map(([i, a, b, href]) => (
              <button key={a} type="button" onClick={() => router.push(href)} className="m-press flex w-full items-center gap-3 rounded-[18px] p-2.5 text-left">
                <span className="grid size-10 place-items-center rounded-[14px] bg-white text-[#9E6105]"><Icon name={i} size={19} /></span>
                <span className="min-w-0 flex-1"><span className="block text-[12px] font-medium text-[#4A4E57]">{a}</span><span className="block truncate text-[14.5px] font-bold text-[#171A1F]">{b}</span></span>
                <span className="text-[12.5px] font-bold text-[#9E6105]">Edit</span>
              </button>
            ))}
          </div>
        </div>
        <div className="px-6 pt-2 pb-6">
          <Cta onClick={() => { save({ done: true }); toast(`Welcome to CAFCO${data.bakery ? `, ${data.bakery}` : ""}`); router.replace("/m"); }}>
            Open my dashboard<Icon name="next" size={17} stroke={2.4} />
          </Cta>
        </div>
      </div>
    </main>
  );
}
