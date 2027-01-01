"use client";

import { useRef, useState } from "react";
import { useDone } from "@/components/app/dialogs";
import { Icon } from "@/components/app/icons";
import { Btn, Card, CardHead, Field, Foot, FormError, Lines, Person, Screen, Select, Split, Status, Steps, Table, Tabs, TextLink, Who, muted, usePager } from "@/components/app/kit";
import { CUSTOMERS } from "@/lib/demo/app";

type Row = { name: string; type: string; phone: string };
const SAMPLE: Row[] = [
  { name: "Rahman Bakery", type: "Shop", phone: "98470 56789" },
  { name: "Hill Palace", type: "Hotel", phone: "98470 12345" },
  { name: "Crown Foods", type: "Shop", phone: "98951 22018" },
  { name: "Kadavu Cafe", type: "Cafe", phone: "97450 33418" },
  { name: "Nadakkavu Mart", type: "Shop", phone: "98950 21876" },
  { name: "Harbour View Cafe", type: "Cafe", phone: "98950 64021" },
  { name: "Palayam Stores", type: "Shop", phone: "" },
  ...["Malabar Tea", "City Point", "Sweet Corner", "Kallai Stores", "Green Valley", "Lulu Bakes", "Hotel Surya", "Happy Mart", "Morning Star", "Beach Point", "Calicut Tea House", "Oasis Cafe", "Kairali Stores", "Fresh Point", "Hotel Maharani", "Sea Pearl", "Nice Bakery"].map((name, i) => ({ name, type: /Hotel/.test(name) ? "Hotel" : /Tea|Cafe/.test(name) ? "Cafe" : "Shop", phone: `9${5470 + i * 131} ${31020 + i * 517}` })),
];
const known = (n: string) => CUSTOMERS.some((c) => c.name.toLowerCase() === n.trim().toLowerCase());
const result = (r: Row) => (known(r.name) ? "Already here" : r.phone.replace(/\D/g, "").length < 10 ? "Check phone" : "Add");
const TONE = { Add: "green", "Already here": "grey", "Check phone": "red" } as const;

/** Splits CSV text into cells, with quotes handled. */
function parse(text: string): string[][] {
  return text
    .replace(/^\ufeff/, "")
    .split(/\r?\n/)
    .filter((l) => l.trim())
    .map((l) => [...l.matchAll(/("(?:[^"]|"")*"|[^,;\t]*)(?:[,;\t]|$)/g)].map((m) => m[1].replace(/^"|"$/g, "").replace(/""/g, '"').trim()).slice(0, 12));
}

/** Import customers (Figma 1566:9446). A real .csv works too. */
export default function ImportCustomers() {
  const [file, setFile] = useState<{ name: string; table: string[][] } | null>(null);
  const [cols, setCols] = useState({ name: 0, phone: 2 });
  const [tab, setTab] = useState("All");
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const { finish, dialog } = useDone("/customers", "Back to Customers");

  const head = file?.table[0] ?? ["Business name", "Type", "Phone"];
  const letter = (i: number) => `Column ${String.fromCharCode(65 + i)}, ${head[i] || "no name"}`;
  const options = head.map((_, i) => letter(i));
  const typeCol = head.findIndex((h) => /type|kind/i.test(h));
  const rows: Row[] = file ? file.table.slice(1).map((r) => ({ name: r[cols.name] ?? "", type: r[typeCol] || "Shop", phone: r[cols.phone] ?? "" })).filter((r) => r.name) : SAMPLE;
  const here = rows.filter((r) => known(r.name)).length, bad = rows.filter((r) => result(r) === "Check phone").length;
  const ready = rows.length - here;
  const tabs = [`All ${rows.length}`, `New ${ready}`, `Already here ${here}`];
  const cur = tabs.find((t) => t.startsWith(tab)) ?? tabs[0];
  const list = usePager(rows.filter((r) => cur.startsWith("All") || known(r.name) === cur.startsWith("Already")), 7, "shops");

  const pick = async (f?: File) => {
    if (!f) return;
    if (!/\.(csv|txt)$/i.test(f.name)) return setError("Save your Excel sheet as .csv first, then choose it here.");
    const table = parse(await f.text());
    if (table.length < 2) return setError("That file has no shops in it.");
    setError("");
    const find = (re: RegExp, other: number) => Math.max(0, table[0].findIndex((h) => re.test(h)) + 1 || other + 1) - 1;
    setCols({ name: find(/name|shop|business/i, 0), phone: find(/phone|mobile|contact|number/i, 1) });
    setFile({ name: f.name, table });
    list.reset();
  };

  return (
    <Screen title="Import customers" sub="Bring in your list from Excel" back="/customers" onSubmit={() => (ready ? finish("Customers added", `${ready} new shops are in your list. ${bad ? `Check the phone number of ${bad}.` : ""}`) : setError("Every shop in this file is already in your list."))}>
      <Split>
        <div className="flex min-w-0 flex-col gap-4 lg:min-h-0">
          <Card className="shrink-0 gap-4">
            <CardHead title="Your file" />
            <Who className="rounded-[18px] bg-[#f6f4ee] p-[12px_16px]" pic={<span className="grid size-11 place-items-center rounded-[14px] bg-[#ffefc0]"><Icon name="doc" className="size-5" /></span>} title={file?.name ?? "my-shops.csv"} sub={`${rows.length} shops found${file ? "" : ", sample list"}`} right={<span className="flex items-center gap-5"><Status tone="green">Ready</Status><TextLink onClick={() => input.current?.click()}>Change file</TextLink></span>} />
            <input ref={input} type="file" accept=".csv,.txt,.xlsx,.xls" hidden onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Shop name is in"><Select value={letter(cols.name)} onChange={(v) => setCols({ ...cols, name: options.indexOf(v) })} options={options} /></Field>
              <Field label="Phone is in"><Select value={letter(cols.phone)} onChange={(v) => setCols({ ...cols, phone: options.indexOf(v) })} options={options} /></Field>
            </div>
            <FormError>{error}</FormError>
          </Card>
          <Card className="flex-1 lg:min-h-0">
            <CardHead title="Check the list" right={<Tabs label="Shops" items={tabs} value={cur} onChange={(t) => { setTab(t.replace(/ \d+$/, "")); list.reset(); }} />} />
            <Table cols="minmax(0,1fr) 80px 130px 130px" head={["Shop", "Type", "Phone", "What happens"]} rows={list.rows.map((r, i) => ({ key: r.name + i, cells: [<Who key="n" pic={<Person name={r.name} size={36} />} title={r.name} />, r.type, r.phone || "No phone", <Status key="s" tone={TONE[result(r)]}>{result(r)}</Status>] }))} />
            {list.foot}
          </Card>
        </div>
        <Card tone="dark" className="ui-scroll">
          <h2 className="text-[22px] font-bold">Ready to import</h2>
          <p className="mt-1 text-[50px] leading-[58px] font-black tracking-[-0.03em] text-[#fac02e]">{ready}</p>
          <p className={`text-[15px] ${muted}`}>new shops will be added</p>
          <Lines className="my-5 border-y border-[#33363b] py-5" rows={[["In your file", rows.length], ["Already here, skipped", here], ["Phone missing", bad]]} />
          <Steps items={[{ title: "Choose file", sub: "Done" }, { title: "Match the columns", sub: "Done" }, { title: "Check the list", sub: "You are here" }, { title: "Import", sub: "Takes a few seconds", done: false }]} />
          <Foot cancel="/customers"><Btn tone="yellow" type="submit">Import {ready} shops</Btn></Foot>
        </Card>
      </Split>
      {dialog}
    </Screen>
  );
}
