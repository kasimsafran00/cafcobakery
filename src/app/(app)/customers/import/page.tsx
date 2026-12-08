"use client";

import { useState } from "react";
import { Field, FieldRow, FlowButton, FlowCard, FlowPage, Line, Select, Workspace, useDone } from "@/components/app/flow";

const PREVIEW = [
  ["Hotel Paragon", "Hotel", "Existing • skip"],
  ["Crown Foods", "Retail", "Existing • skip"],
  ["Rahman Bakery", "Retail", "New"],
];

/** Import customers (Figma 1220:5942). */
export default function ImportCustomers() {
  const [file, setFile] = useState("customers-preview.csv");
  const [match, setMatch] = useState("Match by phone");
  const [nameCol, setNameCol] = useState("Business name");
  const [phoneCol, setPhoneCol] = useState("Phone");
  const { finish, dialog } = useDone("/customers");

  return (
    <FlowPage
      title="Import customers"
      sub="Bring in your customer list from a spreadsheet"
      search="Search customer, phone, area..."
      back="/customers"
      onSubmit={() => finish("Import finished", "24 customers were added. 2 existing customers were skipped.")}
      footer={
        <>
          <FlowButton href="/customers">Cancel</FlowButton>
          <FlowButton primary type="submit">
            Import 24 customers
          </FlowButton>
        </>
      }
    >
      <Workspace full>
        <FlowCard title="Import customer list">
          <FieldRow>
            <Field label="Spreadsheet (CSV)">
              <span className="relative flex h-12 items-center gap-3 rounded-[10px] border border-dashed border-[#d6a21a] bg-[#fffcf2] px-[14px] text-[14px] text-[#2b2b2b]">
                <span className="truncate">{file}</span>
                <span className="ml-auto shrink-0 text-[13px] font-semibold text-[#97570f] underline">Choose file</span>
                <input type="file" accept=".csv" aria-label="Choose CSV file" className="absolute inset-0 cursor-pointer opacity-0" onChange={(e) => e.target.files?.[0] && setFile(e.target.files[0].name)} />
              </span>
            </Field>
            <Field label="Duplicate matching">
              <Select value={match} onChange={setMatch} options={["Match by phone", "Match by name", "Import everything"]} />
            </Field>
          </FieldRow>
          <FieldRow>
            <Field label="Name column">
              <Select value={nameCol} onChange={setNameCol} options={["Business name", "Customer", "Name"]} />
            </Field>
            <Field label="Phone column">
              <Select value={phoneCol} onChange={setPhoneCol} options={["Phone", "Mobile", "Contact"]} />
            </Field>
          </FieldRow>
          <h2 className="text-[16px] font-bold text-[#202326]">Ready to import</h2>
          <div>
            <Line head cells={["Customer", "Type", "Result"]} />
            {PREVIEW.map((r, i) => (
              <Line key={r[0]} last={i === PREVIEW.length - 1} cells={r} />
            ))}
          </div>
        </FlowCard>
      </Workspace>
      {dialog}
    </FlowPage>
  );
}
