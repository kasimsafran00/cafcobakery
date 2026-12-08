"use client";

import { useState } from "react";
import { Field, FieldRow, FlowButton, FlowCard, FlowPage, Line, ReviewCard, Select, TextInput, Workspace, useDone } from "@/components/app/flow";
import { DROPS } from "@/lib/demo/screens";

const ROUTES: Record<string, { driver: string; vehicle: string }> = {
  "Route 1": { driver: "Ravi", vehicle: "Van KL-11-2290" },
  "Route 2": { driver: "Arun", vehicle: "Van KL-11-4421" },
  "Route 3": { driver: "Sajid", vehicle: "Bike" },
};

/** Plan routes (Figma 1220:4472). */
export default function PlanRoutes() {
  const [date, setDate] = useState("2026-12-08");
  const [route, setRoute] = useState("Route 2");
  const [driver, setDriver] = useState("Arun");
  const [vehicle, setVehicle] = useState("Van KL-11-4421");
  const stops = DROPS.filter((d) => d.status !== "DELIVERED").sort((a, b) => a.stop - b.stop);
  const { finish, dialog } = useDone("/deliveries");

  return (
    <FlowPage
      title="Plan routes"
      sub="Assign drivers and order today's stops"
      search="Search customer, driver, route..."
      back="/deliveries"
      onSubmit={() => finish("Route plan saved", `${route} is assigned to ${driver} (${vehicle}) with ${stops.length} stops left.`)}
      footer={
        <>
          <FlowButton href="/deliveries">Cancel</FlowButton>
          <FlowButton primary type="submit">
            Save route plan
          </FlowButton>
        </>
      }
    >
      <Workspace>
        <FlowCard title="Route assignment">
          <FieldRow>
            <Field label="Delivery date">
              <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </Field>
            <Field label="Route">
              <Select
                value={route}
                onChange={(v) => {
                  setRoute(v);
                  setDriver(ROUTES[v].driver);
                  setVehicle(ROUTES[v].vehicle);
                }}
                options={Object.keys(ROUTES)}
              />
            </Field>
          </FieldRow>
          <FieldRow>
            <Field label="Driver">
              <Select value={driver} onChange={setDriver} options={["Arun", "Ravi", "Sajid"]} />
            </Field>
            <Field label="Vehicle">
              <Select value={vehicle} onChange={setVehicle} options={["Van KL-11-4421", "Van KL-11-2290", "Bike"]} />
            </Field>
          </FieldRow>
          <h2 className="text-[16px] font-bold text-[#202326]">Stops to review</h2>
          <div>
            {stops.map((d, i) => (
              <Line key={d.stop} last={i === stops.length - 1} cells={[`Stop ${d.stop}`, d.customer, d.window]} />
            ))}
          </div>
        </FlowCard>
        <ReviewCard title="Before you continue" note="Assign drivers and review the remaining stops." />
      </Workspace>
      {dialog}
    </FlowPage>
  );
}
