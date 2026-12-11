"use client";

import { useState } from "react";
import { ActionPage, Card, Choices, Field, Label, useBackHome } from "@/components/mobile/forms";
import { useMobile } from "@/components/mobile/store";

export default function AddCustomer() {
  const { toast } = useMobile();
  const home = useBackHome();
  const [shop, setShop] = useState("");
  const [owner, setOwner] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState("");
  const [type, setType] = useState<"Café" | "Retail" | "Hotel" | "Caterer">("Café");
  const [credit, setCredit] = useState<"No credit" | "₹10,000" | "₹25,000" | "₹50,000">("₹25,000");
  const [route, setRoute] = useState<"Route 1 · City" | "Route 2 · Beach Rd" | "Route 3 · Feroke">("Route 1 · City");
  const ok = shop.trim().length > 1 && phone.replace(/\D/g, "").length >= 10;
  return (
    <ActionPage title="Add customer" cta="Save customer" disabled={!ok}
      onSubmit={() => { toast(`${shop.trim()} added to ${route.split(" · ")[0]}`); home(); }}>
      <Card className="space-y-3">
        <Field label="Shop name" value={shop} onChange={setShop} placeholder="e.g. Bake House Café" />
        <Field label="Owner name" value={owner} onChange={setOwner} placeholder="e.g. Rafeeq K." />
        <Field label="Phone" value={phone} onChange={setPhone} placeholder="+91 98470 12345" inputMode="tel" />
        <Field label="Area" value={area} onChange={setArea} placeholder="e.g. Kallai Road, Calicut" />
      </Card>
      <Card className="space-y-3">
        <Label>Customer type</Label>
        <Choices items={["Café", "Retail", "Hotel", "Caterer"] as const} value={type} onChange={setType} />
        <Label>Credit limit</Label>
        <Choices items={["No credit", "₹10,000", "₹25,000", "₹50,000"] as const} value={credit} onChange={setCredit} />
        <Label>Delivery route</Label>
        <Choices items={["Route 1 · City", "Route 2 · Beach Rd", "Route 3 · Feroke"] as const} value={route} onChange={setRoute} />
      </Card>
    </ActionPage>
  );
}
