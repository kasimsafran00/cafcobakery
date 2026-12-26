"use client";

import { useState } from "react";
import { useDone } from "@/components/app/dialogs";
import { Bar, Btn, Card, CardHead, Choices, Field, Foot, FormError, Input, Lines, Notes, Screen, Select, Split, Status, TextLink, Thumb, muted } from "@/components/app/kit";
import { newItemId, useInventory } from "@/lib/demo/inventoryStore";
import { ITEMS, ITEM_TYPES, SUPPLIERS, rs, type Item, type ItemType } from "@/lib/demo/app";

const UNITS: Record<string, [string, string]> = { Piece: ["piece", "pieces"], Pack: ["pack", "packs"], Box: ["box", "boxes"], Loaf: ["loaf", "loaves"], Cake: ["cake", "cakes"] };
const PHOTOS = ITEMS.map((i) => i.id);

/** Add item / Edit item (Figma 1564:7974). Saved on this device. */
export function ItemForm({ edit }: { edit?: Item }) {
  const { items, save } = useInventory();
  const [f, setF] = useState({
    name: edit?.name ?? "",
    type: (edit?.type ?? "Snacks") as string,
    supplier: edit?.supplier ?? "Daily Fresh",
    unit: Object.keys(UNITS).find((k) => UNITS[k][0] === edit?.unit[0]) ?? "Piece",
    buy: edit ? String(edit.buy) : "",
    sell: edit ? String(edit.sell) : "",
    qty: edit ? String(edit.qty) : "",
    warn: edit ? String(edit.warn) : "40",
    notes: "",
    show: "Yes, right away" as "Yes, right away" | "Not yet",
    photo: edit ? edit.photo : "croissants",
  });
  const [error, setError] = useState("");
  const { finish, dialog } = useDone("/inventory", "Back to Inventory");
  const set = (k: keyof typeof f) => (v: string) => setF((o) => ({ ...o, [k]: v }));
  const [one, many] = UNITS[f.unit];
  const buy = Number(f.buy) || 0, sell = Number(f.sell) || 0, qty = Number(f.qty) || 0, warn = Number(f.warn) || 0;
  const low = qty < warn;

  const submit = () => {
    if (!f.name.trim()) return setError("Write the item name.");
    if (!buy || !sell) return setError("Write what you buy it for and sell it for.");
    if (f.qty === "") return setError("Write how many you have now.");
    setError("");
    save({
      id: edit?.id ?? newItemId(f.name, items),
      name: f.name.trim(),
      type: f.type as ItemType,
      supplier: f.supplier,
      unit: [one, many],
      buy, sell, qty, warn,
      level: Math.min(100, Math.round((qty / Math.max(1, warn * 3)) * 100)),
      photo: f.photo,
      perDay: edit?.perDay ?? 0,
      added: edit ? edit.added : true,
    });
    finish("Item saved", edit ? `${f.name.trim()} is up to date.` : `${f.name.trim()} ${/s$/.test(f.name.trim()) ? "are" : "is"} now in your stock.`);
  };
  const nextPhoto = () => setF((o) => ({ ...o, photo: PHOTOS[(PHOTOS.indexOf(o.photo ?? "") + 1) % PHOTOS.length] }));

  return (
    <Screen title={edit ? "Edit item" : "Add item"} sub={edit ? edit.name : "Add something new that you sell"} back={edit ? `/inventory/${edit.id}` : "/inventory"} onSubmit={submit}>
      <Split>
        <Card className="ui-scroll gap-4">
          <CardHead title="Item details" />
          <div className="flex flex-wrap items-center gap-5 rounded-[18px] bg-[#f6f4ee] p-3.5">
            <Thumb id={f.photo} name={f.name} size={104} className="rounded-[16px]!" />
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-bold">Item photo</p>
              <p className={`mb-2 text-[13px] ${muted}`}>A clear photo helps your team pick the right item</p>
              <TextLink onClick={nextPhoto}>Change photo</TextLink>
            </div>
          </div>
          <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
            <Field label="Item name"><Input autoFocus={!edit} value={f.name} onChange={set("name")} placeholder="Butter croissants" /></Field>
            <Field label="Type"><Select value={f.type} onChange={set("type")} options={ITEM_TYPES} /></Field>
            <Field label="Supplier"><Select value={f.supplier} onChange={set("supplier")} options={SUPPLIERS.map((s) => s.name)} /></Field>
            <Field label="Sold by"><Select value={f.unit} onChange={set("unit")} options={Object.keys(UNITS)} /></Field>
            <Field label="You buy it for"><Input digits prefix="₹" value={f.buy} onChange={set("buy")} placeholder="45" /></Field>
            <Field label="You sell it for"><Input digits prefix="₹" value={f.sell} onChange={set("sell")} placeholder="60" /></Field>
            <Field label="In stock now"><Input digits suffix={many} value={f.qty} onChange={set("qty")} placeholder="160" /></Field>
            <Field label="Warn me when only"><Input digits suffix={`${many} are left`} value={f.warn} onChange={set("warn")} /></Field>
          </div>
          <Field label="Notes"><Notes rows={2} value={f.notes} onChange={set("notes")} placeholder="Keep in a cool, dry place" /></Field>
          <div className="flex flex-col gap-1.5">
            <span className="text-[13px] font-medium">Show this item to staff</span>
            <Choices label="Show this item to staff" options={["Yes, right away", "Not yet"] as const} value={f.show} onChange={set("show")} />
          </div>
        </Card>
        <Card tone="yellow" className="ui-scroll gap-4">
          <CardHead title="How it looks" />
          <div className="rounded-[18px] bg-white p-3.5">
            <Thumb id={f.photo} name={f.name || "New item"} size={200} className="h-[230px]! w-full! rounded-[14px]!" />
            <p className="mt-3 truncate text-[17px] font-bold">{f.name || "New item"}</p>
            <div className="mt-0.5 mb-3 flex justify-between text-[13px]"><span className="text-[#62656b]">{qty} {many} left</span><Status tone={low ? "red" : "green"}>{low ? "Low" : "Good"}</Status></div>
            <Bar value={(qty / Math.max(1, warn * 4)) * 100} color={low ? "#d23b25" : "#26282c"} />
          </div>
          <Lines rows={[["Buy for", rs(buy)], ["Sell for", rs(sell)], [`You earn on each`, rs(sell - buy)]]} />
          <FormError>{error}</FormError>
          <Foot cancel={edit ? `/inventory/${edit.id}` : "/inventory"}><Btn type="submit">Save item</Btn></Foot>
        </Card>
      </Split>
      {dialog}
    </Screen>
  );
}
