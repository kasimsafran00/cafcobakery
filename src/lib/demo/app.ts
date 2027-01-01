/**
 * Sample data for the owner app, from the Dec 2026 designs (Figma page 1498:7359).
 * "Today" is Thu 24 Dec 2026. Named records match the designs; the rest follow
 * the same pattern so lists page properly. Replace with API calls.
 */

export const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
export const rs = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
export const num = (n: number) => n.toLocaleString("en-IN");
/** "2026-12-25" → "Fri 25 Dec" */
export const day = (iso: string) => {
  const d = new Date(iso + "T00:00:00");
  return Number.isNaN(+d) ? iso : d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }).replace(",", "");
};
export const TODAY = "2026-12-24";
export const TOMORROW = "2026-12-25";
export const addDays = (iso: string, n: number) => {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/* ───────── Items ───────── */

export const ITEM_TYPES = ["Bread", "Cakes", "Snacks", "Biscuits"] as const;
export type ItemType = (typeof ITEM_TYPES)[number];
export type Item = {
  id: string;
  name: string;
  photo?: string;
  type: ItemType;
  /** one, many: "loaf", "loaves" */
  unit: [string, string];
  qty: number;
  /** Order again at this level. */
  warn: number;
  /** How full the shelf is, in percent. */
  level: number;
  buy: number;
  sell: number;
  supplier: string;
  perDay: number;
  added?: boolean;
};
const item = (name: string, type: ItemType, unit: [string, string], qty: number, warn: number, level: number, buy: number, sell: number, supplier: string, perDay: number): Item => ({ id: slug(name), photo: slug(name), name, type, unit, qty, warn, level, buy, sell, supplier, perDay });
const piece: [string, string] = ["piece", "pieces"], pack: [string, string] = ["pack", "packs"];
export const ITEMS: Item[] = [
  item("Milk bread", "Bread", ["loaf", "loaves"], 14, 100, 12, 34, 40, "Malabar Foods", 400),
  item("Soft buns", "Bread", pack, 18, 80, 15, 40, 48, "Daily Fresh", 300),
  item("Cream cake", "Cakes", ["cake", "cakes"], 4, 20, 10, 337, 420, "Sweet Oven", 24),
  item("Cupcakes", "Cakes", piece, 240, 100, 70, 28, 35, "Sweet Oven", 90),
  item("Rusk", "Biscuits", pack, 320, 120, 82, 50, 60, "Malabar Foods", 45),
  item("Butter cookies", "Biscuits", ["box", "boxes"], 185, 100, 55, 60, 175, "Crispy Snacks", 40),
  item("Egg puffs", "Snacks", piece, 410, 150, 76, 18, 24, "Crispy Snacks", 260),
  item("Croissants", "Snacks", piece, 160, 80, 62, 45, 60, "Daily Fresh", 70),
  item("Doughnuts", "Snacks", piece, 275, 100, 80, 32, 40, "Daily Fresh", 95),
];
export const isLow = (i: Item) => i.qty < i.warn;
export const units = (i: Item, n: number) => i.unit[n === 1 ? 0 : 1];
export const findItem = (name: string) => ITEMS.find((i) => i.name === name)!;
/** What to buy when an item runs low. */
export const REORDER = [
  { name: "Milk bread", qty: 400 },
  { name: "Soft buns", qty: 300 },
  { name: "Cream cake", qty: 50 },
];

export type Move = { what: string; who: string; ref: string; when: string; change: number };
export function itemMoves(i: Item): Move[] {
  const first: Move[] =
    i.id === "milk-bread"
      ? [
          { what: "Sold to Beach Cafe", who: "With Arun", ref: "BIL-1052", when: "Today, 1:02 PM", change: -20 },
          { what: "Sold to Malabar Stores", who: "With Ravi", ref: "BIL-1050", when: "Today, 12:31 PM", change: -18 },
          { what: "Sold to Hill Palace", who: "With Arun", ref: "BIL-1049", when: "Today, 12:10 PM", change: -24 },
          { what: "Came from Malabar Foods", who: "Checked by Faisal", ref: "PO-0212", when: "23 Dec, 7:00 AM", change: 450 },
          { what: "Damaged", who: "Reported by Faisal", ref: "No bill", when: "22 Dec, 5:00 PM", change: -6 },
          { what: "Came from Malabar Foods", who: "Checked by Faisal", ref: "PO-0205", when: "19 Dec, 7:00 AM", change: 400 },
        ]
      : [];
  if (i.added) return [{ what: "Added to your stock", who: "By you", ref: "No bill", when: "Today", change: i.qty }];
  return [
    ...first,
    ...Array.from({ length: 84 - first.length }, (_, n): Move => {
      const came = n % 9 === 4;
      const shop = CUSTOMERS[(n * 5) % CUSTOMERS.length];
      return {
        what: came ? `Came from ${i.supplier}` : `Sold to ${shop.name}`,
        who: came ? "Checked by Faisal" : `With ${["Arun", "Ravi", "Sajid"][n % 3]}`,
        ref: came ? `PO-0${204 - n}` : `BIL-${1046 - n * 3}`,
        when: `${dayBack(i.id === "milk-bread" ? 5 + Math.floor(n / 6) : Math.floor(n / 6))}, ${6 + (n % 6)}:${String((n * 17) % 60).padStart(2, "0")} AM`,
        change: came ? i.perDay : -(4 + ((n * 7) % 22)),
      };
    }),
  ];
}
function dayBack(n: number) {
  if (n === 0) return "Today";
  const d = new Date(Date.UTC(2026, 11, 24 - n));
  return `${d.getUTCDate()} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getUTCMonth()]}`;
}
export const WEEK_DAYS = ["Fri", "Sat", "Sun", "Mon", "Tue", "Wed", "Today"];
export const soldWeek = (i: Item) => [0.95, 1.025, 0.9875, 0.9, 1.005, 0.995, 1.05].map((f, n) => ({ label: WEEK_DAYS[n], value: Math.round(i.perDay * f) }));

/* ───────── Shops (customers) ───────── */

export type ShopType = "Hotel" | "Cafe" | "Shop";
export type Customer = {
  name: string;
  owner: string;
  photo?: string;
  area: string;
  type: ShopType;
  orders: number;
  last: string;
  owes: number;
  status: "Active" | "On hold" | "New";
  phone: string;
  time: string;
  driver: string;
  since: string;
  bought: string;
  pays: string;
  limit: number;
  usual: [string, number][];
};
const shop = (name: string, owner: string, photo: string, area: string, type: ShopType, orders: number, last: string, owes: number, status: Customer["status"], phone: string, driver: string, since: string, bought: string, pays: string, limit: number, usual: [string, number][], time = "7:00 AM"): Customer => ({ name, owner, photo: photo || undefined, area, type, orders, last, owes, status, phone, driver, since, bought, pays, limit, usual, time });
const MORE_SHOPS: [string, string, string, ShopType][] = [
  ["K.R Bakery", "Kareem R.", "Nadakkavu", "Shop"], ["Al Noor Stores", "Noushad A.", "Kallai", "Shop"], ["Sea View Cafe", "Biju K.", "Beach Road", "Cafe"], ["Family Mart", "Shaji P.", "Kallai", "Shop"],
  ["Tea Time", "Latheef M.", "Nadakkavu", "Cafe"], ["Nila Stores", "Haris K.", "Palayam", "Shop"], ["Fresh Basket", "Jamal V.", "Mavoor Road", "Shop"], ["Grand Residency", "Mohan D.", "Bank Road", "Hotel"],
  ["Coffee Corner", "Akhil S.", "Mananchira", "Cafe"], ["Town Mart", "Nasar T.", "Feroke", "Shop"], ["Hotel Rahmath", "Rahmath A.", "Beach Road", "Hotel"], ["Daily Needs", "Sunil B.", "Ramanattukara", "Shop"],
  ["Spice Garden", "Prakash N.", "Mavoor Road", "Hotel"], ["Corner Cafe", "Rahul M.", "Puthiyara", "Cafe"], ["Metro Stores", "Ashraf C.", "Medical College", "Shop"], ["Lake Side Cafe", "Jins P.", "Kuttiady Road", "Cafe"],
  ["Royal Inn", "Dinesh V.", "Railway Station Road", "Hotel"], ["Super Save", "Yusuf K.", "Kunnamangalam", "Shop"], ["Good Morning Tea", "Babu R.", "Chevayur", "Cafe"], ["Beach Hotel", "Thomas J.", "Beach Road", "Hotel"],
  ["Anand Stores", "Anand P.", "West Hill", "Shop"], ["College Canteen", "Sreeni K.", "Devagiri", "Cafe"], ["Village Mart", "Moidu E.", "Olavanna", "Shop"], ["Blue Tea House", "Ismail N.", "Elathur", "Cafe"],
  ["Pearl Residency", "George M.", "Eranhipalam", "Hotel"], ["Smile Stores", "Vijay S.", "Vellimadukunnu", "Shop"], ["Friends Cafe", "Nithin T.", "Thondayad", "Cafe"], ["Quick Stop", "Firoz H.", "Pantheerankavu", "Shop"],
  ["Hotel Sagar", "Sagar L.", "Mavoor Road", "Hotel"], ["Lucky Stores", "Hameed O.", "Beypore", "Shop"], ["Sunset Cafe", "Arjun D.", "Kappad", "Cafe"], ["Mini Mart", "Ramesh K.", "Karaparamba", "Shop"],
  ["Bus Stand Tea", "Kunjumon C.", "Mofussil Stand", "Cafe"], ["New Bazaar", "Salam P.", "Meenchanda", "Shop"],
];
export const CUSTOMERS: Customer[] = [
  shop("Hill Palace", "Rahman K.", "rahman", "Mavoor Road", "Hotel", 24, "Today", 21400, "Active", "+91 98470 12345", "Arun Kumar", "January 2024", "₹6.2L", "5 days", 50000, [["Milk bread", 60], ["Soft buns", 40], ["Egg puffs", 50], ["Cream cake", 2]], "6:30 AM"),
  shop("Crown Foods", "Anwar P.", "ameen", "Beach Road", "Shop", 18, "Today", 0, "Active", "+91 98951 22018", "Arun Kumar", "March 2024", "₹3.9L", "1 day", 30000, [["Milk bread", 40], ["Rusk", 12]]),
  shop("Green Mart", "Basheer M.", "ravi", "Palayam", "Shop", 16, "Today", 14000, "On hold", "+91 97440 55120", "Ravi Menon", "August 2024", "₹2.8L", "14 days", 15000, [["Soft buns", 50], ["Milk bread", 30]]),
  shop("Sunrise", "Suresh V.", "suresh", "Beach Road", "Cafe", 12, "12 Dec", 18600, "On hold", "+91 94470 88321", "Ravi Menon", "February 2025", "₹1.9L", "12 days", 20000, [["Croissants", 30], ["Cream cake", 3]]),
  shop("Beach Cafe", "Vinod T.", "vinod", "Beach Road", "Cafe", 11, "Today", 8240, "Active", "+91 98460 41207", "Arun Kumar", "June 2024", "₹1.6L", "6 days", 15000, [["Milk bread", 20], ["Cream cake", 14], ["Cupcakes", 6]]),
  shop("City Bakers", "Rafi C.", "rafi", "Mananchira", "Shop", 9, "Today", 9250, "Active", "+91 98460 77812", "Arun Kumar", "October 2024", "₹1.2L", "7 days", 20000, [["Soft buns", 30], ["Rusk", 10]]),
  shop("Star Bakes", "Manoj N.", "manoj", "Kallai", "Shop", 8, "Today", 0, "Active", "+91 95620 33190", "Sajid P.", "December 2024", "₹0.9L", "1 day", 10000, [["Milk bread", 20], ["Doughnuts", 16]]),
  shop("Malabar Stores", "Salim A.", "salim", "Palayam", "Shop", 8, "Today", 4000, "Active", "+91 94460 18220", "Ravi Menon", "May 2024", "₹1.1L", "7 days", 20000, [["Cream cake", 20], ["Milk bread", 18]]),
  shop("New Star Bakery", "Ajith R.", "arun", "Feroke", "Shop", 6, "22 Dec", 1980, "New", "+91 97470 66024", "Ravi Menon", "December 2026", "₹0.6L", "4 days", 10000, [["Rusk", 8], ["Soft buns", 20]]),
  ...MORE_SHOPS.map(([name, owner, area, type], i) =>
    shop(name, owner, i === 0 ? "hamza" : "", area, type, 5 - Math.floor(i / 9), ["Today", "23 Dec", "22 Dec", "21 Dec"][i % 4], i === 0 ? 3120 : i <= 10 ? [430, 520, 610, 700, 480, 650, 560, 720, 590, 570][i - 1] : 0, i % 7 === 5 && i < 36 ? "New" : "Active", `+91 9${74600 + i * 137} ${20110 + i * 811}`, ["Sajid P.", "Ravi Menon", "Arun Kumar"][i % 3], `${["March", "July", "October"][i % 3]} 2025`, `₹0.${6 - Math.floor(i / 7)}L`, `${3 + (i % 5)} days`, 10000, [[ITEMS[i % 9].name, 10 + (i % 4) * 5], [ITEMS[(i + 4) % 9].name, 8]]),
  ),
];
export const findShop = (name: string) => CUSTOMERS.find((c) => c.name === name);
export const orderValue = (rows: [string, number][]) => rows.reduce((s, [n, q]) => s + findItem(n).sell * q, 0);

/* ───────── Bills ───────── */

export type BillStatus = "Paid" | "Part paid" | "Unpaid";
export type Bill = { no: string; shop: string; time: string; items: number; amount: number; status: BillStatus };
const bill = (n: number, shop: string, time: string, items: number, amount: number, status: BillStatus): Bill => ({ no: `BIL-${n}`, shop, time, items, amount, status });
const FIRST_BILLS = [
  bill(1052, "Beach Cafe", "1:02 PM", 42, 8240, "Unpaid"),
  bill(1051, "Star Bakes", "12:48 PM", 36, 6900, "Paid"),
  bill(1050, "Malabar Stores", "12:31 PM", 58, 11350, "Part paid"),
  bill(1049, "Hill Palace", "12:10 PM", 64, 12780, "Paid"),
  bill(1048, "Green Mart", "11:52 AM", 29, 5460, "Paid"),
  bill(1047, "City Bakers", "11:30 AM", 47, 9250, "Unpaid"),
  bill(1046, "Crown Foods", "11:05 AM", 38, 7120, "Paid"),
  bill(1045, "K.R Bakery", "10:40 AM", 16, 3120, "Unpaid"),
];
/** The last 7 days: 214 bills, 176 of them paid. */
export const BILLS: Bill[] = [
  ...FIRST_BILLS,
  ...Array.from({ length: 206 }, (_, i) => {
    const today = i < 38, mins = today ? 630 - i * 6 : 780 - ((i * 13) % 420);
    const time = `${((Math.floor(mins / 60) + 11) % 12) + 1}:${String(mins % 60).padStart(2, "0")} ${mins >= 720 ? "PM" : "AM"}`;
    return bill(1044 - i, CUSTOMERS[(i * 7) % CUSTOMERS.length].name, today ? time : `${dayBack(1 + Math.floor((i - 38) / 28))}, ${time}`, 12 + ((i * 11) % 48), 2400 + ((i * 1370) % 10200), i % 6 === 2 ? (i % 12 === 2 ? "Unpaid" : "Part paid") : "Paid");
  }),
];
export const billTone = (s: string) => (s === "Paid" ? "green" : s === "Part paid" ? "yellow" : "red") as "green" | "yellow" | "red";
export const billDay = (b: Bill) => (b.time.includes(",") ? b.time : `today at ${b.time}`);

export type BillLine = { name: string; qty: number; rate: number };
export function billLines(b: Bill): BillLine[] {
  if (b.no === "BIL-1050") return [{ name: "Cream cake", qty: 20, rate: 420 }, { name: "Milk bread", qty: 18, rate: 40 }, { name: "Soft buns", qty: 10, rate: 48 }, { name: "Butter cookies", qty: 10, rate: 175 }];
  if (b.no === "BIL-1052") return [{ name: "Milk bread", qty: 20, rate: 40 }, { name: "Cream cake", qty: 14, rate: 420 }, { name: "Cupcakes", qty: 6, rate: 35 }, { name: "Croissants", qty: 2, rate: 60 }];
  // Share the bill's item count over its shop's usual items.
  const names = [...new Set([...(findShop(b.shop)?.usual.map(([n]) => n) ?? []), "Milk bread", "Egg puffs", "Rusk"])].slice(0, 4);
  let left = b.items;
  return names.map((name, i) => {
    const qty = i === names.length - 1 ? left : Math.max(1, Math.floor(left * 0.4));
    left -= qty;
    return { name, qty, rate: findItem(name).sell };
  });
}
export const billPaid = (b: Bill) => (b.status === "Paid" ? b.amount : b.status === "Unpaid" ? 0 : b.no === "BIL-1050" ? 7350 : Math.round((b.amount * 0.6) / 10) * 10);

export const SALES_WEEK = [2.1, 2.6, 2.4, 2.1, 2.4, 2.4, 2.8].map((v, i) => ({ label: WEEK_DAYS[i], value: v, text: `₹${v}L` }));
export const SALES_HOURS = ([["6 AM", 33, "₹18,100"], ["7 AM", 63, "₹34,500"], ["8 AM", 89, "₹48,700"], ["9 AM", 114, "₹62,400"], ["10 AM", 81, "₹44,300"], ["11 AM", 58, "₹31,750"], ["12 PM", 52, "₹28,900"], ["1 PM", 29, "₹16,000"]] as const).map(([label, value, money]) => ({ label, value, money }));
export const TOP_SHOPS = [
  { name: "Hill Palace", bills: 12, amount: 64200 },
  { name: "Crown Foods", bills: 9, amount: 41850 },
  { name: "Green Mart", bills: 11, amount: 38900 },
  { name: "Beach Cafe", bills: 8, amount: 31400 },
  { name: "Malabar Stores", bills: 7, amount: 24600 },
  { name: "City Bakers", bills: 5, amount: 22150 },
];

/* ───────── Suppliers and orders ───────── */

export type Supplier = { name: string; sells: string; items: string[]; owed: number; by: string; month: number; orders: number; terms: string; onTime: string; contact: string; photo?: string; role: string; phone: string; place: string; since: string; min: number };
export const SUPPLIERS: Supplier[] = [
  { name: "Malabar Foods", sells: "Bread and rusk", items: ["Milk bread", "Rusk"], owed: 12400, by: "26 Dec", month: 62000, orders: 4, terms: "15 days", onTime: "9 of 10", contact: "Hamza V.", photo: "hamza", role: "Sales manager", phone: "+91 98470 22118", place: "Feroke, Kozhikode", since: "2023", min: 3000 },
  { name: "Daily Fresh", sells: "Buns and pastries", items: ["Soft buns", "Croissants", "Doughnuts"], owed: 11400, by: "28 Dec", month: 54000, orders: 5, terms: "15 days", onTime: "10 of 10", contact: "Rafi C.", photo: "rafi", role: "Owner", phone: "+91 97450 60218", place: "Nadakkavu, Kozhikode", since: "2023", min: 2500 },
  { name: "Sweet Oven", sells: "Cakes", items: ["Cream cake", "Cupcakes"], owed: 9000, by: "2 Jan", month: 38000, orders: 3, terms: "15 days", onTime: "8 of 10", contact: "Manoj N.", photo: "manoj", role: "Sales manager", phone: "+91 98470 31125", place: "Mavoor Road, Kozhikode", since: "2024", min: 4000 },
  { name: "Crispy Snacks", sells: "Cookies and puffs", items: ["Butter cookies", "Egg puffs"], owed: 5400, by: "5 Jan", month: 31000, orders: 3, terms: "15 days", onTime: "9 of 10", contact: "Vinod T.", photo: "vinod", role: "Owner", phone: "+91 98460 55210", place: "Ramanattukara, Kozhikode", since: "2024", min: 2000 },
  { name: "Kerala Treats", sells: "Biscuits", items: ["Butter cookies", "Rusk"], owed: 0, by: "", month: 8000, orders: 1, terms: "On delivery", onTime: "7 of 10", contact: "Joseph M.", role: "Owner", phone: "+91 94950 81204", place: "Kunnamangalam, Kozhikode", since: "2025", min: 1500 },
  { name: "Golden Crust", sells: "Bread and buns", items: ["Milk bread", "Soft buns"], owed: 0, by: "", month: 11000, orders: 2, terms: "7 days", onTime: "8 of 10", contact: "Salim A.", role: "Sales manager", phone: "+91 95670 11890", place: "Beypore, Kozhikode", since: "2025", min: 2000 },
];
export type OrderStatus = "To approve" | "On the way" | "Received";
export type Order = { no: string; item: string; title: string; qty: number; supplier: string; when: string; amount: number; status: OrderStatus };
const order = (n: number, title: string, item: string, qty: number, supplier: string, when: string, amount: number, status: OrderStatus): Order => ({ no: `PO-0${n}`, title, item, qty, supplier, when, amount, status });
export const ORDERS: Order[] = [
  order(222, "400 milk bread", "Milk bread", 400, "Malabar Foods", "26 Dec", 13600, "To approve"),
  order(221, "300 packs of soft buns", "Soft buns", 300, "Daily Fresh", "26 Dec", 12000, "To approve"),
  order(220, "50 cream cakes", "Cream cake", 50, "Sweet Oven", "27 Dec", 16850, "To approve"),
  order(219, "400 boxes of butter cookies", "Butter cookies", 400, "Crispy Snacks", "25 Dec", 24000, "On the way"),
  order(218, "368 packs of rusk", "Rusk", 368, "Malabar Foods", "26 Dec", 18400, "On the way"),
  order(217, "Egg puffs and samosas", "Egg puffs", 1194, "Crispy Snacks", "26 Dec", 21500, "On the way"),
  order(216, "500 croissants", "Croissants", 500, "Daily Fresh", "28 Dec", 22500, "On the way"),
  order(215, "600 cupcakes", "Cupcakes", 600, "Sweet Oven", "22 Dec", 16800, "Received"),
  order(214, "350 doughnuts", "Doughnuts", 350, "Daily Fresh", "21 Dec", 11200, "Received"),
  order(213, "200 packs of soft buns", "Soft buns", 200, "Golden Crust", "23 Dec", 8000, "Received"),
  order(212, "365 milk bread", "Milk bread", 365, "Malabar Foods", "23 Dec", 12400, "Received"),
  ...Array.from({ length: 27 }, (_, i): Order => {
    const s = SUPPLIERS[(i * 5 + 3) % 6], it = findItem(s.items[i % s.items.length]), qty = [80, 120, 200, 60, 150][i % 5];
    return order(211 - i, `${qty} ${it.unit[1] === "loaves" || it.unit[1] === "pieces" || it.unit[1] === "cakes" ? it.name.toLowerCase() : `${it.unit[1]} of ${it.name.toLowerCase()}`}`, it.name, qty, s.name, dayBack(4 + i), qty * it.buy, "Received");
  }),
];
export const orderTone = (s: string) => (s === "To approve" || s === "To pay" ? "red" : s === "On the way" ? "yellow" : "green") as "red" | "yellow" | "green";
/** A supplier's own order list, with what's paid. */
export function supplierOrders(s: Supplier) {
  if (s.name !== "Malabar Foods") return ORDERS.filter((o) => o.supplier === s.name).map((o, i) => ({ ...o, state: o.status === "Received" ? (i < 3 && s.owed && ORDERS.find((x) => x.supplier === s.name && x.status === "Received") === o ? "To pay" : "Paid") : o.status }));
  const named = [
    { ...ORDERS[0], state: "To approve" },
    { ...ORDERS[4], state: "On the way" },
    { ...ORDERS[10], state: "To pay" },
  ];
  const old = [["205", "400 milk bread", "Milk bread", 400, "19 Dec", 13600], ["198", "80 packs of rusk", "Rusk", 80, "12 Dec", 4000], ["191", "400 milk bread", "Milk bread", 400, "5 Dec", 13600], ["186", "200 packs of rusk", "Rusk", 200, "28 Nov", 10000]] as const;
  return [...named, ...old.map(([n, t, it, q, w, a]) => ({ ...order(Number(n), t, it, q, s.name, w, a, "Received"), state: "Paid" }))];
}
export function findOrder(id: string) {
  return ORDERS.find((o) => slug(o.no) === id);
}

/* ───────── Money to collect ───────── */

export type Due = { shop: string; bills: number; when: string; group: "Late" | "Due today" | "Due soon"; amount: number };
export const DUES: Due[] = [
  { shop: "Sunrise", bills: 2, when: "12 days late", group: "Late", amount: 18600 },
  { shop: "Green Mart", bills: 1, when: "8 days late", group: "Late", amount: 14000 },
  { shop: "City Bakers", bills: 1, when: "Due today", group: "Due today", amount: 9250 },
  { shop: "Hill Palace", bills: 3, when: "Due in 3 days", group: "Due soon", amount: 21400 },
  { shop: "Beach Cafe", bills: 1, when: "Due in 5 days", group: "Due soon", amount: 8240 },
  { shop: "Malabar Stores", bills: 1, when: "Due in 5 days", group: "Due soon", amount: 4000 },
  { shop: "K.R Bakery", bills: 1, when: "Due in 6 days", group: "Due soon", amount: 3120 },
  { shop: "New Star Bakery", bills: 1, when: "Due in 7 days", group: "Due soon", amount: 1980 },
  ...CUSTOMERS.slice(10, 20).map((c): Due => ({ shop: c.name, bills: 1, when: "Due in 7 days", group: "Due soon", amount: c.owes })),
];
export const TO_COLLECT = DUES.reduce((s, d) => s + d.amount, 0);
/** Unpaid bills of a shop, oldest first. They add up to what the shop owes. */
export function openBills(shop: string): { no: string; note: string; amount: number }[] {
  if (shop === "Sunrise") return [{ no: "BIL-0958", note: "12 Dec, 12 days late", amount: 10400 }, { no: "BIL-0963", note: "12 Dec, 12 days late", amount: 8200 }];
  if (shop === "Hill Palace") return [{ no: "BIL-1041", note: "22 Dec, due in 3 days", amount: 8200 }, { no: "BIL-1033", note: "21 Dec, due in 5 days", amount: 7400 }, { no: "BIL-1026", note: "20 Dec, due in 6 days", amount: 5800 }];
  const d = DUES.find((x) => x.shop === shop);
  if (!d) return [];
  const b = FIRST_BILLS.find((x) => x.shop === shop && x.status !== "Paid");
  return [{ no: b?.no ?? "BIL-0990", note: `${b ? "24 Dec" : "18 Dec"}, ${d.when.toLowerCase()}`, amount: d.amount }];
}
export type Payment = { shop: string; bill: string; how: "UPI" | "Cash" | "Cheque"; by: string; when: string; amount: number };
export const PAYMENTS: Payment[] = [
  { shop: "Malabar Stores", bill: "BIL-1050", how: "UPI", by: "Ravi", when: "Today, 12:35 PM", amount: 7350 },
  { shop: "Star Bakes", bill: "BIL-1051", how: "Cash", by: "Sajid", when: "Today, 9:05 AM", amount: 6900 },
  { shop: "Crown Foods", bill: "BIL-1046", how: "UPI", by: "Ameen", when: "Today, 9:40 AM", amount: 7120 },
  { shop: "Hill Palace", bill: "BIL-1018", how: "Cheque", by: "Arun", when: "Yesterday, 10:50 AM", amount: 9960 },
  { shop: "Beach Cafe", bill: "BIL-1022", how: "UPI", by: "Ameen", when: "Yesterday, 4:10 PM", amount: 8120 },
  { shop: "City Bakers", bill: "BIL-1002", how: "Cash", by: "Arun", when: "22 Dec, 11:15 AM", amount: 6450 },
  { shop: "Green Mart", bill: "BIL-0990", how: "Cash", by: "Ravi", when: "22 Dec, 10:20 AM", amount: 8200 },
  { shop: "Hill Palace", bill: "BIL-1007", how: "UPI", by: "Arun", when: "21 Dec, 10:45 AM", amount: 9100 },
  { shop: "Crown Foods", bill: "BIL-0998", how: "UPI", by: "Ameen", when: "21 Dec, 9:30 AM", amount: 15000 },
  { shop: "Hill Palace", bill: "BIL-0996", how: "UPI", by: "Arun", when: "20 Dec, 10:30 AM", amount: 10960 },
  { shop: "K.R Bakery", bill: "BIL-0982", how: "Cash", by: "Sajid", when: "20 Dec, 12:10 PM", amount: 12050 },
  { shop: "Star Bakes", bill: "BIL-0977", how: "UPI", by: "Ameen", when: "19 Dec, 5:20 PM", amount: 4950 },
  { shop: "Malabar Stores", bill: "BIL-0971", how: "Cheque", by: "Ravi", when: "19 Dec, 12:40 PM", amount: 8640 },
  { shop: "Beach Cafe", bill: "BIL-0966", how: "UPI", by: "Ameen", when: "18 Dec, 3:15 PM", amount: 9500 },
];
export const PROMISED = [
  { shop: "City Bakers", note: "Cash with Arun", amount: 9250 },
  { shop: "K.R Bakery", note: "UPI by noon", amount: 3120 },
  { shop: "Hill Palace", note: "Cheque, part of the bill", amount: 11480 },
];

/* ───────── Staff ───────── */

export type Job = "Drivers" | "Stock" | "Billing";
export type Staff = { name: string; short: string; photo: string; job: Job; role: string; shift: string; leave?: string; phone: string; salary: number; extra: number; since: string; week: string; came: string };
/** `week`: Mon to Sat, W worked, O off, N not yet. */
export const STAFF: Staff[] = [
  { name: "Arun Kumar", short: "Arun", photo: "arun", job: "Drivers", role: "Driver", shift: "6 AM to 2 PM", phone: "+91 98471 30022", salary: 23000, extra: 1500, since: "March 2023", week: "WWWWNN", came: "6:02 AM" },
  { name: "Ravi Menon", short: "Ravi", photo: "ravi", job: "Drivers", role: "Driver", shift: "6 AM to 2 PM", phone: "+91 94461 20877", salary: 23000, extra: 0, since: "July 2024", week: "WWOWNN", came: "6:10 AM" },
  { name: "Sajid P.", short: "Sajid", photo: "sajid", job: "Drivers", role: "Bike delivery", shift: "7 AM to 3 PM", phone: "+91 90374 55102", salary: 19000, extra: 0, since: "January 2025", week: "WWWWNN", came: "6:55 AM" },
  { name: "Faisal T.", short: "Faisal", photo: "faisal", job: "Stock", role: "Stock keeper", shift: "5 AM to 1 PM", phone: "+91 98466 31209", salary: 28000, extra: 1200, since: "November 2023", week: "WWWWNN", came: "4:58 AM" },
  { name: "Joseph O.", short: "Joseph", photo: "joseph", job: "Stock", role: "Packing", shift: "5 AM to 1 PM", phone: "+91 97441 87014", salary: 21000, extra: 800, since: "February 2024", week: "WOWWNN", came: "5:04 AM" },
  { name: "Nikhil", short: "Nikhil", photo: "nikhil", job: "Billing", role: "Billing", shift: "8 AM to 5 PM", phone: "+91 95390 64418", salary: 24000, extra: 0, since: "May 2024", week: "WWWWNN", came: "7:59 AM" },
  { name: "Shibu", short: "Shibu", photo: "shibu", job: "Stock", role: "Packing", shift: "On leave", leave: "Back on 26 Dec", phone: "+91 98952 11730", salary: 21000, extra: 0, since: "September 2024", week: "WWOONN", came: "" },
  { name: "Rejith", short: "Rejith", photo: "rejith", job: "Billing", role: "Billing", shift: "On leave", leave: "Back on 26 Dec", phone: "+91 94003 52961", salary: 21500, extra: 0, since: "November 2026", week: "WOOONN", came: "" },
];
export const staffBy = (short: string) => STAFF.find((s) => s.short === short || s.name === short);
export const DRIVERS = STAFF.filter((s) => s.job === "Drivers");
export const LEAVE = [
  { name: "Joseph O.", note: "2 and 3 Jan, family function" },
  { name: "Nikhil", note: "6 Jan, one day" },
];

/* ───────── Deliveries ───────── */

export type Stop = { id: string; shop: string; area: string; driver: string; time: string; items: number; collected: number; status: "On the way" | "To do" | "Done"; bill?: string };
const stop = (shop: string, area: string, driver: string, time: string, items: number, status: Stop["status"], collected = 0, bill?: string): Stop => ({ id: slug(shop), shop, area, driver, time, items, status, collected, bill });
export const STOPS: Stop[] = [
  stop("Beach Cafe", "Beach Road", "Arun", "11:30 AM", 42, "On the way", 0, "BIL-1052"),
  stop("New Star Bakery", "Feroke", "Ravi", "12:15 PM", 12, "To do"),
  stop("K.R Bakery", "Nadakkavu", "Sajid", "12:30 PM", 16, "To do", 0, "BIL-1045"),
  stop("Hill Palace", "Mavoor Road", "Arun", "10:45 AM", 64, "Done", 0, "BIL-1049"),
  stop("Green Mart", "Palayam", "Ravi", "10:20 AM", 29, "Done", 0, "BIL-1048"),
  stop("Crown Foods", "Beach Road", "Arun", "9:40 AM", 38, "Done", 0, "BIL-1046"),
  stop("Star Bakes", "Kallai", "Sajid", "9:05 AM", 36, "Done", 1500, "BIL-1051"),
  stop("Family Mart", "Kallai", "Arun", "10:25 AM", 30, "Done", 2100),
  stop("Sea View Cafe", "Beach Road", "Arun", "10:05 AM", 22, "Done", 2100),
  stop("Nila Stores", "Palayam", "Ravi", "9:50 AM", 18, "Done", 2800),
  stop("City Bakers", "Mananchira", "Ravi", "8:40 AM", 47, "Done", 0, "BIL-1047"),
  stop("Tea Time", "Nadakkavu", "Sajid", "8:20 AM", 14, "Done"),
];
export const stopTone = (s: Stop["status"]) => (s === "Done" ? "green" : s === "On the way" ? "yellow" : "grey") as "green" | "yellow" | "grey";
export const vehicleOf = (driver: string) => (driver.startsWith("Arun") ? "KL 11 AB 4421" : driver.startsWith("Ravi") ? "KL 11 AB 2290" : "Bike, KL 11 BC 1180");
export const FREE_STOPS = [
  { shop: "Al Noor Stores", area: "Kallai", time: "8:15 AM", items: 24, best: "Sajid P." },
  { shop: "Rahman Bakery", area: "Main Road", time: "8:40 AM", items: 30, best: "Arun Kumar" },
  { shop: "Tea Time", area: "Nadakkavu", time: "9:10 AM", items: 18, best: "Sajid P." },
  { shop: "Family Mart", area: "Kallai", time: "9:30 AM", items: 36, best: "Ravi Menon" },
];

/* ───────── Reports ───────── */

export const MONTHS = [
  { m: "Dec", sales: 58, costs: 46 }, { m: "Jan", sales: 60, costs: 47.5 }, { m: "Feb", sales: 59, costs: 47 }, { m: "Mar", sales: 63, costs: 50 }, { m: "Apr", sales: 66, costs: 51.5 }, { m: "May", sales: 68, costs: 53 },
  { m: "Jun", sales: 71, costs: 55.5 }, { m: "Jul", sales: 74, costs: 56.5 }, { m: "Aug", sales: 70, costs: 54.5 }, { m: "Sep", sales: 82, costs: 61 }, { m: "Oct", sales: 86, costs: 64.5 }, { m: "Nov", sales: 103, costs: 77 },
];
export type Report = { id: string; name: string; meta: string };
export const SAVED_REPORTS: Report[] = [
  { id: "november-sales", name: "November sales", meta: "PDF, 1 Dec" },
  { id: "gst-november", name: "GST for November", meta: "Excel, 1 Dec" },
  { id: "stock-count", name: "Stock count", meta: "PDF, 30 Nov" },
  { id: "who-needs-to-pay", name: "Who needs to pay", meta: "PDF, 28 Nov" },
  { id: "supplier-payments", name: "Supplier payments", meta: "Excel, 25 Nov" },
];

/* ───────── Notifications ───────── */

export type Note = { id: string; title: string; text: string; action: string; href?: string; remind?: string; when: string; kind: "Money" | "Stock" | "Other"; isNew: boolean; product?: string; person?: string; icon?: "truck" | "reports" };
export const NOTES: Note[] = [
  { id: "low", title: "Three items are running low", text: "Milk bread, soft buns and cream cake", action: "Order", href: "/inventory", when: "4 min ago", kind: "Stock", isNew: true, product: "milk-bread" },
  { id: "sunrise", title: "Sunrise is 12 days late", text: "₹18,600 to collect", action: "Remind", remind: "Sunrise", when: "18 min ago", kind: "Money", isNew: true, person: "suresh" },
  { id: "orders", title: "3 purchase orders are ready", text: "₹42,450 in total, waiting for your OK", action: "Approve", href: "/purchases", when: "40 min ago", kind: "Stock", isNew: true, product: "soft-buns" },
  { id: "beach", title: "Beach Cafe wants a later delivery", text: "They asked for 12:30 PM", action: "Change time", href: "/deliveries/beach-cafe", when: "1 hour ago", kind: "Other", isNew: true, person: "vinod" },
  { id: "crown", title: "Crown Foods paid ₹7,120", text: "UPI, bill BIL-1046", action: "See payment", href: "/collections/history", when: "2 hours ago", kind: "Money", isNew: false, person: "ameen" },
  { id: "leave", title: "Joseph asked for leave", text: "2 and 3 Jan, family function", action: "Reply", href: "/staff", when: "3 hours ago", kind: "Other", isNew: false, person: "joseph" },
  { id: "report", title: "Yesterday's report is ready", text: "You sold ₹2,40,000", action: "Open", href: "/reports", when: "Yesterday", kind: "Other", isNew: false, icon: "reports" },
  { id: "cupcakes", title: "Sweet Oven delivered 600 cupcakes", text: "Order PO-0215", action: "See order", href: "/purchases/po-0215", when: "22 Dec", kind: "Stock", isNew: false, product: "cupcakes" },
];
export const ALERTS = [
  { id: "low", title: "Low stock", sub: "When an item is running low", on: true },
  { id: "late", title: "Late payments", sub: "When a shop pays late", on: true },
  { id: "delivery", title: "Deliveries", sub: "When a driver needs help", on: true },
  { id: "paid", title: "Payments", sub: "Every time a shop pays", on: false },
  { id: "daily", title: "Daily report", sub: "Each night at 9 PM", on: true },
  { id: "leave", title: "Staff leave", sub: "When someone asks for leave", on: true },
];
export const shopTone = (s: Customer["status"]) => (s === "Active" ? "green" : s === "New" ? "yellow" : "red") as "green" | "yellow" | "red";
