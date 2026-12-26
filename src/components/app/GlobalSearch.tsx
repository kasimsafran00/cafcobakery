"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/components/ui/cn";
import { BILLS, CUSTOMERS, STAFF, SUPPLIERS, isLow, rs, slug, units } from "@/lib/demo/app";
import { useInventory } from "@/lib/demo/inventoryStore";
import { Icon, type IconName } from "./icons";
import { NAV } from "./nav";

/*
 * Top-bar search. Typing shows matches across the whole app (screens, products,
 * customers, bills, suppliers, staff); the filter button picks where to look.
 * On screens with their own list, "This page" filters that list instead.
 */

type Scope = "page" | "all" | "products" | "customers" | "bills" | "suppliers" | "staff" | "screens";
type Hit = { kind: Exclude<Scope, "page" | "all">; title: string; sub: string; href: string };

const SCOPES: { id: Scope; label: string; icon: IconName }[] = [
  { id: "page", label: "This page", icon: "doc" },
  { id: "all", label: "Everything", icon: "search" },
  { id: "products", label: "Items", icon: "inventory" },
  { id: "customers", label: "Customers", icon: "customers" },
  { id: "bills", label: "Bills", icon: "sales" },
  { id: "suppliers", label: "Suppliers", icon: "purchases" },
  { id: "staff", label: "Staff", icon: "staff" },
  { id: "screens", label: "Screens", icon: "overview" },
];
const KIND_LABEL: Record<Hit["kind"], string> = { products: "Item", customers: "Customer", bills: "Bill", suppliers: "Supplier", staff: "Staff", screens: "Screen" };

const EXTRA_SCREENS = [
  { label: "New bill", href: "/sales/new", blurb: "Make a bill for a shop" },
  { label: "Add payment", href: "/collections/record", blurb: "A shop paid you" },
  { label: "Payment history", href: "/collections/history", blurb: "Every payment you got" },
  { label: "Add item", href: "/inventory/new", blurb: "Something new that you sell" },
  { label: "New order", href: "/purchases/new", blurb: "Buy stock from a supplier" },
  { label: "Suppliers", href: "/purchases/suppliers", blurb: "Who you buy from" },
  { label: "Add customer", href: "/customers/new", blurb: "Add a shop, hotel or cafe" },
  { label: "Plan routes", href: "/deliveries/plan", blurb: "Tomorrow's delivery routes" },
  { label: "Attendance", href: "/staff/attendance", blurb: "Who worked this week" },
  { label: "Profile", href: "/profile", blurb: "Your photo and details" },
  { label: "Business settings", href: "/profile/business", blurb: "What shops see on your bills" },
  { label: "Settings", href: "/settings", blurb: "Language, dates, team access and safety" },
  { label: "Notifications", href: "/notifications", blurb: "What needs your help" },
];

export function GlobalSearch({ placeholder, onSearch }: { placeholder: string; onSearch?: (q: string) => void }) {
  const router = useRouter();
  const { items } = useInventory();
  const [q, setQ] = useState("");
  const [scope, setScope] = useState<Scope>(onSearch ? "page" : "all");
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  // A link like /inventory?q=Eggs opens the page already filtered.
  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get("q");
    if (v && onSearch) {
      setQ(v);
      onSearch(v);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const away = (e: MouseEvent) => {
      if (!box.current?.contains(e.target as Node)) {
        setOpen(false);
        setMenu(false);
      }
    };
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  }, []);

  const hits = useMemo<Hit[]>(() => {
    const n = q.trim().toLowerCase();
    if (!n || scope === "page") return [];
    const has = (...s: string[]) => s.join(" ").toLowerCase().includes(n);
    const want = (k: Hit["kind"]) => scope === "all" || scope === k;
    const out: Hit[] = [];
    if (want("screens"))
      for (const s of [...NAV.map((x) => ({ label: x.label, href: x.href, blurb: x.blurb ?? "" })), ...EXTRA_SCREENS])
        if (has(s.label, s.blurb)) out.push({ kind: "screens", title: s.label, sub: s.blurb || "Open screen", href: s.href });
    if (want("products"))
      for (const p of items) if (has(p.name, p.type, p.supplier)) out.push({ kind: "products", title: p.name, sub: `${p.qty} ${units(p, p.qty)} left${isLow(p) ? ", running low" : ""}`, href: `/inventory/${p.id}` });
    if (want("customers"))
      for (const c of CUSTOMERS) if (has(c.name, c.owner, c.area, c.phone, c.type)) out.push({ kind: "customers", title: c.name, sub: `${c.type}, ${c.area}${c.owes ? `, owes ${rs(c.owes)}` : ""}`, href: `/customers/${slug(c.name)}` });
    if (want("bills"))
      for (const b of BILLS) if (has(b.no, b.shop)) out.push({ kind: "bills", title: b.no, sub: `${b.shop}, ${rs(b.amount)}, ${b.status.toLowerCase()}`, href: `/sales/${slug(b.no)}` });
    if (want("suppliers"))
      for (const s of SUPPLIERS) if (has(s.name, s.sells)) out.push({ kind: "suppliers", title: s.name, sub: s.sells, href: `/purchases/suppliers/${slug(s.name)}` });
    if (want("staff"))
      for (const p of STAFF) if (has(p.name, p.role)) out.push({ kind: "staff", title: p.name, sub: p.role, href: `/staff/${slug(p.name)}` });
    if (scope !== "all") return out.slice(0, 8);
    // Everything: at most 3 of each kind, so one kind can't fill the list.
    const per: Record<string, number> = {};
    return out.filter((h) => (per[h.kind] = (per[h.kind] ?? 0) + 1) <= 3).slice(0, 9);
  }, [q, scope, items]);

  const go = (h: Hit) => {
    setOpen(false);
    setQ("");
    onSearch?.("");
    router.push(h.href);
  };
  const pickScope = (s: Scope) => {
    setScope(s);
    setMenu(false);
    onSearch?.(s === "page" ? q : "");
    setOpen(!!q.trim());
    input.current?.focus();
  };
  const scopeLabel = SCOPES.find((s) => s.id === scope)!.label;
  const showResults = open && !menu && scope !== "page" && q.trim() !== "";

  return (
    <div ref={box} className="relative order-last w-full lg:order-none lg:w-[376px]">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (hits[active]) go(hits[active]);
        }}
        className={cn("flex h-10 items-center gap-2.5 rounded-[20px] border-[1.5px] bg-white pr-1 pl-4 transition-colors", open || menu ? "border-[#fac02e]" : "border-transparent hover:border-[#f3d27a]")}
      >
        <Image src="/dashboard/search.svg" alt="" width={16} height={16} className="opacity-70" />
        <input
          ref={input}
          aria-label={placeholder}
          placeholder={scope === "page" || scope === "all" ? placeholder : `Search ${scopeLabel.toLowerCase()}...`}
          value={q}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQ(e.target.value);
            setActive(0);
            setOpen(true);
            if (scope === "page") onSearch?.(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setOpen(false);
              setMenu(false);
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, Math.max(hits.length - 1, 0)));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            }
          }}
          className="min-w-0 flex-1 bg-transparent text-[13px] font-medium outline-none placeholder:text-[#62656b]"
          style={{ outline: "none" }}
        />
        {scope !== "all" && scope !== "page" && (
          <span className="rounded-full bg-[#fac02e] px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-[#17181a]">{scopeLabel}</span>
        )}
        <button
          type="button"
          aria-label={`Search in: ${scopeLabel}. Change`}
          aria-expanded={menu}
          onClick={() => setMenu((m) => !m)}
          className={cn("grid size-[30px] shrink-0 place-items-center rounded-full transition-colors", menu ? "bg-[#fac02e]" : "text-[#62656b] hover:bg-[#fff7df]")}
        >
          <Icon name="filter" className="size-4" />
        </button>
      </form>

      {menu && (
        <div role="menu" aria-label="Search in" className="absolute top-[48px] right-0 z-50 w-[220px] rounded-[16px] bg-white p-1.5 shadow-[0_12px_32px_rgba(20,23,28,0.18)]">
          <p className="px-2.5 pt-1.5 pb-1 text-[11px] font-semibold text-[#62656b]">Search in</p>
          {SCOPES.filter((s) => s.id !== "page" || onSearch).map((s) => (
            <button
              key={s.id}
              type="button"
              role="menuitemradio"
              aria-checked={scope === s.id}
              onClick={() => pickScope(s.id)}
              className={cn("flex w-full items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-left text-[13.5px] font-medium text-[#17181a]", scope === s.id ? "bg-[#ffefc0]" : "hover:bg-[#f6f4ee]")}
            >
              <Icon name={s.icon} className="size-4 text-[#62656b]" />
              <span className="flex-1">{s.label}</span>
              {scope === s.id && <Icon name="check" className="size-4 text-[#c48a00]" />}
            </button>
          ))}
        </div>
      )}

      {showResults && (
        <div role="listbox" aria-label="Search results" className="absolute top-[48px] left-0 z-50 w-full overflow-hidden rounded-[16px] bg-white shadow-[0_12px_32px_rgba(20,23,28,0.18)]">
          {hits.length ? (
            <ul className="p-1.5">
              {hits.map((h, i) => (
                <li key={h.kind + h.href + h.title}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={i === active}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => go(h)}
                    className={cn("flex w-full items-center gap-3 rounded-[10px] px-2.5 py-2 text-left", i === active ? "bg-[#ffefc0]" : "")}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13.5px] font-semibold text-[#17181a]">{h.title}</span>
                      <span className="block truncate text-[11.5px] font-medium text-[#62656b]">{h.sub}</span>
                    </span>
                    <span className="rounded-full bg-[#f6f4ee] px-2 py-0.5 text-[10.5px] font-semibold text-[#3d4046]">{KIND_LABEL[h.kind]}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-3.5 text-[13px] font-medium text-[#62656b]">
              Nothing found for “{q.trim()}”{scope !== "all" ? ` in ${scopeLabel.toLowerCase()}` : ""}.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
