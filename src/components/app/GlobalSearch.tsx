"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/components/ui/cn";
import { BILLS_WEEK, CUSTOMERS, STAFF } from "@/lib/demo/screens";
import { SUPPLIERS, rupees, slug } from "@/lib/demo/flows";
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
  { id: "products", label: "Products", icon: "inventory" },
  { id: "customers", label: "Customers", icon: "customers" },
  { id: "bills", label: "Bills", icon: "sales" },
  { id: "suppliers", label: "Suppliers", icon: "purchases" },
  { id: "staff", label: "Staff", icon: "staff" },
  { id: "screens", label: "Screens", icon: "overview" },
];
const KIND_LABEL: Record<Hit["kind"], string> = { products: "Product", customers: "Customer", bills: "Bill", suppliers: "Supplier", staff: "Staff", screens: "Screen" };

const EXTRA_SCREENS = [
  { label: "New bill", href: "/sales/new", blurb: "Bill a customer" },
  { label: "Record payment", href: "/collections/record", blurb: "Take a payment against dues" },
  { label: "New purchase order", href: "/purchases/new", blurb: "Order from a supplier" },
  { label: "Add customer", href: "/customers/new", blurb: "Add a shop, café or hotel" },
  { label: "Plan routes", href: "/deliveries/plan", blurb: "Plan today's delivery routes" },
  { label: "Attendance", href: "/staff/attendance", blurb: "Mark staff attendance" },
  { label: "My profile", href: "/profile", blurb: "Your photo and details" },
  { label: "Settings", href: "/settings", blurb: "Preferences, security, alerts and team access" },
  { label: "Notifications", href: "/notifications", blurb: "Alerts and updates" },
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
      for (const p of items) if (has(p.name, p.sku, p.category, p.supplier)) out.push({ kind: "products", title: p.name, sub: `${p.sku} · ${p.qty} ${p.unit} in stock`, href: `/inventory?q=${encodeURIComponent(p.name)}` });
    if (want("customers"))
      for (const c of CUSTOMERS) if (has(c.name, c.area, c.phone, c.type)) out.push({ kind: "customers", title: c.name, sub: `${c.type} · ${c.area}${c.balance ? ` · ${rupees(c.balance)} due` : ""}`, href: `/customers/${slug(c.name)}` });
    if (want("bills"))
      for (const b of BILLS_WEEK) if (has(b.no, b.customer)) out.push({ kind: "bills", title: b.no, sub: `${b.customer} · ${rupees(b.amount)} · ${b.status.toLowerCase()}`, href: `/sales/${slug(b.no)}` });
    if (want("suppliers"))
      for (const s of SUPPLIERS) if (has(s.name, s.supplies)) out.push({ kind: "suppliers", title: s.name, sub: s.supplies, href: `/purchases/suppliers/${slug(s.name)}` });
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
    <div ref={box} className="relative w-full sm:w-[420px]">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (hits[active]) go(hits[active]);
        }}
        className={cn("flex h-[42px] items-center gap-2.5 rounded-full border bg-[#2c3036] pr-1.5 pl-4", open || menu ? "border-[#fac02e]/70" : "border-[#3a3e45]")}
      >
        <Image src="/dashboard/search.svg" alt="" width={16} height={16} className="opacity-70 invert" />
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
          className="min-w-0 flex-1 bg-transparent text-[14px] text-white outline-none placeholder:text-white/50"
          style={{ outline: "none" }}
        />
        {scope !== "all" && scope !== "page" && (
          <span className="rounded-full bg-[#fac02e] px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-[#171a1f]">{scopeLabel}</span>
        )}
        <button
          type="button"
          aria-label={`Search in: ${scopeLabel}. Change`}
          aria-expanded={menu}
          onClick={() => setMenu((m) => !m)}
          className={cn("grid size-[30px] shrink-0 place-items-center rounded-full transition-colors", menu ? "bg-[#fac02e] text-[#171a1f]" : "bg-[#3a3e45] text-white/80 hover:bg-[#474c54]")}
        >
          <Icon name="filter" className="size-4" />
        </button>
      </form>

      {menu && (
        <div role="menu" aria-label="Search in" className="absolute top-[50px] right-0 z-50 w-[220px] rounded-[16px] border border-[#ece8e0] bg-white p-1.5 shadow-[0_12px_32px_rgba(20,23,28,0.18)]">
          <p className="px-2.5 pt-1.5 pb-1 text-[11px] font-semibold tracking-[0.06em] text-[#6b707a] uppercase">Search in</p>
          {SCOPES.filter((s) => s.id !== "page" || onSearch).map((s) => (
            <button
              key={s.id}
              type="button"
              role="menuitemradio"
              aria-checked={scope === s.id}
              onClick={() => pickScope(s.id)}
              className={cn("flex w-full items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-left text-[13.5px] font-medium text-[#171a1f]", scope === s.id ? "bg-[#fff6dd]" : "hover:bg-[#f7f5f1]")}
            >
              <Icon name={s.icon} className="size-4 text-[#6b707a]" />
              <span className="flex-1">{s.label}</span>
              {scope === s.id && <Icon name="check" className="size-4 text-[#c48a00]" />}
            </button>
          ))}
        </div>
      )}

      {showResults && (
        <div role="listbox" aria-label="Search results" className="absolute top-[50px] left-0 z-50 w-full overflow-hidden rounded-[16px] border border-[#ece8e0] bg-white shadow-[0_12px_32px_rgba(20,23,28,0.18)]">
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
                    className={cn("flex w-full items-center gap-3 rounded-[10px] px-2.5 py-2 text-left", i === active ? "bg-[#fff6dd]" : "")}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13.5px] font-semibold text-[#171a1f]">{h.title}</span>
                      <span className="block truncate text-[11.5px] font-medium text-[#6b707a]">{h.sub}</span>
                    </span>
                    <span className="rounded-full bg-[#f7f5f1] px-2 py-0.5 text-[10.5px] font-semibold text-[#4a4f57]">{KIND_LABEL[h.kind]}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-3.5 text-[13px] font-medium text-[#6b707a]">
              Nothing found for “{q.trim()}”{scope !== "all" ? ` in ${scopeLabel.toLowerCase()}` : ""}.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
