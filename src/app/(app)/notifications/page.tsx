"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FlowButton } from "@/components/app/flow";
import { Icon, type IconName } from "@/components/app/icons";
import { Page, PageHeader } from "@/components/app/kit";
import { cn } from "@/components/ui/cn";
import { NOTIFICATIONS, type Note } from "@/lib/demo/flows";

const ICON: Record<Note["cat"], { icon: IconName; bg: string; fg: string }> = {
  Inventory: { icon: "pkg", bg: "bg-[#fdecea]", fg: "text-[#c62828]" },
  Collections: { icon: "wallet", bg: "bg-[#fdecea]", fg: "text-[#c62828]" },
  Reports: { icon: "reports", bg: "bg-white", fg: "text-[#202326]" },
  Purchases: { icon: "truck", bg: "bg-white", fg: "text-[#202326]" },
  "Business updates": { icon: "doc", bg: "bg-white", fg: "text-[#202326]" },
};

/** Notifications (Figma "CAFCO / Notifications" 1214:3689). */
export default function Notifications() {
  const [read, setRead] = useState<string[]>([]);
  useEffect(() => {
    setRead(JSON.parse(localStorage.getItem("cafco.read") ?? "[]"));
  }, []);
  const mark = (t: string[]) => {
    const next = [...new Set([...read, ...t])];
    setRead(next);
    localStorage.setItem("cafco.read", JSON.stringify(next));
  };
  const unread = NOTIFICATIONS.filter((n) => n.day === "Today" && !read.includes(n.title));

  return (
    <Page>
      <PageHeader title="Notifications" sub="Stay on top of your bakery's activity" search="Search products, bills, customers..." />
      <div className="fx-stagger mt-6 flex flex-col gap-4 lg:mt-[22px]">
        <section className="flex flex-wrap items-center gap-6 rounded-[18px] bg-[linear-gradient(143deg,#ffe18c_0%,#fff7e3_100%)] p-6">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-[6px] bg-[#fac02e] px-2.5 py-1.5 text-[14px] font-bold text-[#202326]">{unread.length} unread</span>
              <h2 className="text-[16px] font-bold text-[#202326]">{unread.length ? "A few things need your attention" : "You're all caught up"}</h2>
            </div>
            <p className="mt-3 text-[14px] text-[#2b2b2b]">Keep your stock, collections and daily operations on track.</p>
          </div>
          {unread.length > 0 && (
            <button type="button" onClick={() => mark(unread.map((n) => n.title))} className="text-[13px] font-semibold text-[#97570f] underline">
              Mark all as read
            </button>
          )}
          <FlowButton href="/dashboard" className="sm:w-[196px]">
            Back to dashboard
          </FlowButton>
        </section>
        <section className="flex flex-col gap-2 rounded-[18px] border border-[#ece8e0] bg-white py-4">
          <div className="flex items-center gap-3 px-6">
            <h2 className="text-[16px] font-bold text-[#202326]">All notifications</h2>
            <span className="text-[12px] text-[#4a4f57]">{NOTIFICATIONS.length} total</span>
            <span className="ml-auto text-[12px] text-[#4a4f57]">Latest first</span>
          </div>
          {(["Today", "Yesterday"] as const).map((day) => {
            const list = NOTIFICATIONS.filter((n) => n.day === day);
            return (
              <div key={day}>
                <div className="flex items-center gap-3 px-6 py-3">
                  <h3 className="text-[14px] font-bold text-[#202326]">{day}</h3>
                  <span className="text-[12px] text-[#4a4f57]">{list.length} notifications</span>
                </div>
                {list.map((n) => {
                  const isUnread = day === "Today" && !read.includes(n.title);
                  const ic = ICON[n.cat];
                  return (
                    <Link
                      key={n.title}
                      href={n.href}
                      onClick={() => mark([n.title])}
                      className={cn("flex items-center gap-4 px-6 py-3 transition hover:brightness-[0.98]", isUnread ? "bg-[#fff4d2]" : "bg-white hover:bg-[#fffcf2]")}
                    >
                      <span className={cn("grid size-11 shrink-0 place-items-center rounded-[12px] border border-[#f0e0ba]", ic.bg, ic.fg)}>
                        <Icon name={ic.icon} className="size-5" />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="text-[14px] font-bold text-[#202326]">{n.title}</span>
                        <span className="truncate text-[14px] text-[#2b2b2b]">{n.text}</span>
                        <span className="flex gap-2 text-[12px]">
                          <span className={n.cat === "Inventory" || n.cat === "Collections" ? "text-[#c62828]" : "text-[#4a4f57]"}>{n.cat}</span>
                          {isUnread && <span className="text-[11px] font-semibold text-[#8f660a]">Unread</span>}
                        </span>
                      </span>
                      <span className="flex w-[110px] shrink-0 flex-col items-end gap-2 text-[12px] text-[#4a4f57]">
                        {n.when}
                        {isUnread && <span className="size-[7px] rounded-full bg-[#8f660a]" />}
                      </span>
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </section>
      </div>
    </Page>
  );
}
