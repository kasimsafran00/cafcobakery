"use client";

import { notFound, useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/onboarding/Logo";
import { Confirm, ReminderDialog } from "@/components/app/dialogs";
import { Bar, Btn, Card, CardHead, Foot, Person, Screen, Split, Status, Steps, TextLink, Thumb, Who, muted, useToast } from "@/components/app/kit";
import { BILLS, STOPS, addDays, billDay, billLines, billPaid, billTone, day, findItem, findShop, num, rs, slug, units, TODAY } from "@/lib/demo/app";

/** Bill details (Figma 1565:7948). */
export default function BillPage() {
  const { id } = useParams<{ id: string }>();
  const say = useToast();
  const router = useRouter();
  const [remind, setRemind] = useState<string | null>(null);
  const [cancel, setCancel] = useState(false);
  const b = BILLS.find((x) => slug(x.no) === id);
  if (!b) notFound();
  const c = findShop(b.shop)!;
  const lines = billLines(b);
  const sum = lines.reduce((s, l) => s + l.qty * l.rate, 0);
  const paid = billPaid(b), left = b.amount - paid;
  const driver = c.driver.split(" ")[0];
  const today = !b.time.includes(",");
  const date = today ? "24 Dec" : b.time.split(",")[0];
  const time = b.time.split(", ").pop()!;
  const due = b.no === "BIL-1050" ? "31 Dec" : day(addDays(TODAY, 7)).slice(4);
  const stop = STOPS.find((s) => s.bill === b.no);
  const waiting = !!stop && stop.status !== "Done";

  const share = async () => {
    const text = `${b.no} for ${b.shop}, ${rs(b.amount)}${left ? `, ${rs(left)} left to pay` : ", paid"}. CAFCO Bakery`;
    try {
      if (navigator.share) await navigator.share({ title: b.no, text });
      else {
        await navigator.clipboard.writeText(text);
        say("Bill copied, ready to paste");
      }
    } catch (e) {
      // AbortError only means they closed the share sheet.
      if ((e as Error).name !== "AbortError") say("Your browser blocked sharing. Try Print instead");
    }
  };

  return (
    <Screen title={b.no} sub={`${b.shop}, ${billDay(b)}`} back="/sales" action={<Btn icon="share" onClick={share}>Share bill</Btn>}>
      <Split>
        <Card className="ui-scroll gap-5 p-[26px_30px]!" label="Bill">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div><Logo size={0.7} /><p className={`mt-1 text-[15px] ${muted}`}>Beach Road, Kozhikode</p></div>
            <div className="text-right"><p className="text-[25px] leading-8 font-bold">{b.no}</p><p className={`mb-1 text-[15px] ${muted}`}>{today ? "Thu 24 Dec 2026" : `${date} 2026`}</p><Status tone={billTone(b.status)}>{b.status}</Status></div>
          </div>
          <div className="grid gap-4 rounded-[18px] bg-[#f6f4ee] p-[14px_18px] sm:grid-cols-[1.4fr_1fr_1fr]">
            <Who pic={<Person id={c.photo} name={b.shop} size={42} />} title={b.shop} sub={`${c.owner.replace(/\.$/, "")}, ${c.area}`} />
            <div className="text-[15px]"><p className={muted}>{waiting ? "With" : "Delivered by"}</p><b>{driver}</b></div>
            <div className="text-[15px]"><p className={muted}>{left ? "Pay by" : "Payment"}</p><b>{left ? due : "All paid"}</b></div>
          </div>
          <div className="flex flex-1 flex-col">
            <div className="grid grid-cols-[minmax(0,1fr)_60px_90px_90px] gap-3 rounded-[10px] bg-[#f4f4f2] px-3 py-1.5 text-[14px] text-[#62656b]"><span>Item</span><span>Price</span><span>How many</span><span className="text-right">Total</span></div>
            {lines.map((l) => {
              const it = findItem(l.name);
              return (
                <div key={l.name} className="grid min-h-[64px] grid-cols-[minmax(0,1fr)_60px_90px_90px] items-center gap-3 border-b border-[#ece9e2] px-3 text-[16px] last:border-0">
                  <Who pic={<Thumb id={it.id} size={46} />} title={l.name} />
                  <span>{rs(l.rate)}</span><span>{l.qty} {units(it, l.qty)}</span><b className="text-right">{rs(l.qty * l.rate)}</b>
                </div>
              );
            })}
          </div>
          <div className="ml-auto flex w-full max-w-[300px] flex-col gap-2.5 text-[16px]">
            <div className="flex justify-between"><span className={muted}>{num(b.items)} items</span><b>{rs(sum)}</b></div>
            {sum !== b.amount && <div className="flex justify-between"><span className={muted}>Price agreed with {b.shop}</span><b>{sum > b.amount ? "-" : "+"}{rs(Math.abs(b.amount - sum))}</b></div>}
            <div className="flex justify-between"><span className={muted}>Tax</span><b>Included</b></div>
            <div className="flex items-baseline justify-between border-t border-[#ece9e2] pt-3"><b className="text-[17px]">Total</b><b className="text-[27px]">{rs(b.amount)}</b></div>
          </div>
        </Card>
        <div className="flex min-w-0 flex-col gap-4 lg:min-h-0">
          <Card tone="yellow" className="shrink-0">
            <h2 className="text-[17px] font-bold">{left ? "Still to pay" : "Fully paid"}</h2>
            <p className="mb-3 text-[44px] leading-[52px] font-black tracking-[-0.03em]">{rs(left || b.amount)}</p>
            <Bar value={(paid / b.amount) * 100} track="#f8db8c" />
            <p className={`mt-2 text-[15px] ${muted}`}>{rs(paid)} paid of {rs(b.amount)}</p>
            {left > 0 && <Foot cancel={() => setRemind(b.shop)} cancelLabel="Send reminder"><Btn href={`/collections/record?customer=${encodeURIComponent(b.shop)}&from=/sales/${id}`}>Add payment</Btn></Foot>}
          </Card>
          <Card className="ui-scroll min-h-0 flex-1 gap-5">
            <CardHead title="What happened" />
            <Steps
              items={[
                { title: "Bill made", sub: b.no === "BIL-1050" ? "Today, 9:40 AM by Nikhil" : `${today ? "Today" : date} by Nikhil` },
                { title: "Packed", sub: b.no === "BIL-1050" ? "Today, 10:15 AM by Joseph" : `${today ? "Today" : date} by Joseph` },
                { title: waiting ? "Delivery" : "Delivered", sub: waiting ? `About ${stop!.time} with ${driver}` : `${today ? "Today" : date}, ${time} by ${driver}`, done: !waiting },
                ...(paid && left ? [{ title: "Part paid", sub: b.no === "BIL-1050" ? "₹7,350 by UPI, 12:35 PM" : `${rs(paid)} by UPI` }] : []),
                { title: "Fully paid", sub: left ? `${rs(left)} left, due ${due}` : `${rs(b.amount)} received`, done: !left },
              ]}
            />
            <div className="mt-auto flex gap-6 pt-3"><TextLink onClick={() => window.print()}>Print</TextLink><TextLink href={`/sales/new?edit=${b.no}`}>Edit bill</TextLink><TextLink tone="red" onClick={() => setCancel(true)}>Cancel bill</TextLink></div>
          </Card>
        </div>
      </Split>
      <ReminderDialog shop={remind} onClose={() => setRemind(null)} />
      <Confirm open={cancel} onClose={() => setCancel(false)} title="Cancel this bill?" text={`${b.no} for ${b.shop} will be cancelled and the items go back to your stock. You cannot undo this.`} yes="Yes, cancel bill" no="Keep bill" onYes={() => { say(`${b.no} cancelled`); router.push("/sales"); }} />
    </Screen>
  );
}
