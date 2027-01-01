"use client";

import Link from "next/link";
import { useState } from "react";
import { DownloadDialog, EmailReportDialog } from "@/components/app/dialogs";
import { Icon } from "@/components/app/icons";
import { Bar, Btn, Card, CardHead, More, Screen, Split, Stat, Tabs, TextLink, Thumb, Trend, Who, muted } from "@/components/app/kit";
import { MONTHS, SAVED_REPORTS } from "@/lib/demo/app";

const SPAN = { "3 months": 3, "6 months": 6, "1 year": 12 } as const;
const SELLS = [["milk-bread", "Milk bread", 92], ["soft-buns", "Soft buns", 78], ["cream-cake", "Cream cake", 71], ["egg-puffs", "Egg puffs", 54], ["rusk", "Rusk", 43]] as const;

/** Reports (Figma 1547:8197). */
export default function Reports() {
  const [span, setSpan] = useState<keyof typeof SPAN>("6 months");
  const [down, setDown] = useState(false);
  const [mail, setMail] = useState(false);
  const months = MONTHS.slice(-SPAN[span]);

  return (
    <Screen title="Reports" sub="How your business did from June to November" search="Search" action={<Btn icon="download" onClick={() => setDown(true)}>Download</Btn>}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:h-[130px] lg:shrink-0 lg:grid-cols-4">
        <Stat label="Sales" value="₹4.86Cr" note="+12% vs last 6 months" visual={<Trend />} />
        <Stat label="Costs" value="₹3.69Cr" note="+9% vs last 6 months" visual={<Trend shape="wave" color="#26282c" />} />
        <Stat dark label="Profit" value="₹1.17Cr" note="Best month: November" visual={<Trend shape="climb" dark />} />
        <Stat label="GST to pay" value="₹24.3L" note="File by 20 Jan" href="/reports/gst-november" />
      </div>
      <Split>
        <div className="flex min-w-0 flex-col gap-4 lg:min-h-0">
          <Card className="flex-1 max-lg:min-h-[340px] lg:min-h-0">
            <CardHead title="Sales and costs" sub="In lakh rupees" right={<Tabs label="How long" items={Object.keys(SPAN) as (keyof typeof SPAN)[]} value={span} onChange={setSpan} />} />
            <div className="mt-4 flex min-h-[180px] flex-1 items-stretch gap-3 sm:gap-5">
              {months.map((m, i) => (
                <div key={m.m} className="flex min-w-0 flex-1 flex-col items-center gap-2" title={`${m.m}: sales ₹${m.sales}L, costs ₹${m.costs}L`}>
                  <div className="flex w-full flex-1 items-end justify-center gap-1.5">
                    {([["sales", "#fac02e"], ["costs", "#26282c"]] as const).map(([k, c]) => (
                      <div key={k} className="flex h-full w-full max-w-[40px] flex-col items-center justify-end">
                        {span !== "1 year" && <span className={`mb-1.5 text-[14px] ${k === "sales" ? "font-bold" : muted}`}>{m[k]}</span>}
                        <span className="fx-col w-full rounded-[7px]" style={{ height: `${(m[k] / 103) * 88}%`, background: c, animationDelay: `${i * 0.04}s` }} />
                      </div>
                    ))}
                  </div>
                  <span className={`text-[14px] ${m.m === "Nov" ? "font-bold" : muted}`}>{m.m}</span>
                </div>
              ))}
            </div>
            <div className={`mt-4 flex gap-6 text-[14px] ${muted}`}><span className="flex items-center gap-2"><i className="size-2.5 rounded-full bg-[#fac02e]" />Sales</span><span className="flex items-center gap-2"><i className="size-2.5 rounded-full bg-[#26282c]" />Costs</span></div>
          </Card>
          <Card className="shrink-0">
            <CardHead title="What sells most" right={<More href="/reports/november-sales" />} />
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {SELLS.map(([id, name, v]) => <Link key={id} href={`/inventory/${id}`} className="ui-tile group p-2.5"><Thumb id={id} size={120} className="h-[118px]! w-full! rounded-[13px]! transition-transform group-hover:scale-[1.03]" /><p className="mt-2.5 truncate text-[16px] font-bold">{name}</p><p className={`text-[15px] ${muted}`}>₹{v}L</p></Link>)}
            </div>
          </Card>
        </div>
        <div className="flex min-w-0 flex-col gap-4 lg:min-h-0">
          <Card tone="yellow" className="shrink-0 gap-1">
            <h2 className="text-[17px] font-bold">What you keep</h2>
            <p className="text-[50px] leading-[58px] font-black tracking-[-0.03em]">₹24</p>
            <p className={`text-[15px] ${muted}`}>profit from every ₹100 you sell</p>
            <Bar value={96} track="#f8db8c" className="mt-6" />
            <div className="mt-2 flex justify-between text-[15px]"><span className={muted}>Your goal is ₹25</span><b>Almost there</b></div>
          </Card>
          <Card className="ui-scroll flex-1">
            <CardHead title="Saved reports" right={<TextLink onClick={() => setMail(true)}>Email a report</TextLink>} />
            <ul className="mt-2 flex flex-1 flex-col divide-y divide-[#ece9e2]">
              {SAVED_REPORTS.map((r) => <li key={r.id} className="flex min-h-[62px] flex-1 items-center"><Link href={`/reports/${r.id}`} className="ui-row ui-row-go -mx-2 w-[calc(100%+16px)] p-2"><Who pic={<span className="grid size-10 shrink-0 place-items-center rounded-[13px] bg-[#ffefc0]"><Icon name="doc" className="size-[18px]" /></span>} title={r.name} sub={r.meta} right={<Icon name="next" className="size-3.5" />} /></Link></li>)}
            </ul>
          </Card>
        </div>
      </Split>
      <DownloadDialog open={down} onClose={() => setDown(false)} what="report" rows={[["Month", "Sales (lakh)", "Costs (lakh)", "Profit (lakh)"], ...months.map((m) => [m.m, m.sales, m.costs, m.sales - m.costs])]} />
      <EmailReportDialog open={mail} onClose={() => setMail(false)} />
    </Screen>
  );
}
