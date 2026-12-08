"use client";

import { useState } from "react";
import { Field, FormDialog, Select, TextInput } from "./flow";
import { useToast } from "./kit";

/** Export records (Figma "CAFCO dialog / Export records" 1220:7423). PDF opens the print sheet. */
export function ExportDialog({
  open,
  onClose,
  what,
  format: initial = "PDF",
  onCsv,
}: {
  open: boolean;
  onClose: () => void;
  what: string;
  format?: string;
  onCsv?: () => void;
}) {
  const say = useToast();
  const [format, setFormat] = useState(initial);
  const [include, setInclude] = useState("Current filtered view");
  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title="Export records"
      sub={`Choose a format for ${what}.`}
      action="Prepare export"
      onDone={() => {
        onClose();
        if (format === "PDF") setTimeout(() => window.print(), 50);
        else if (onCsv) onCsv();
        else say(`${format} export of ${what} is ready`);
      }}
    >
      <Field label="Format">
        <Select value={format} onChange={setFormat} options={["PDF", "CSV", "Excel"]} />
      </Field>
      <Field label="Include">
        <Select value={include} onChange={setInclude} options={["Current filtered view", "All records", "This month only"]} />
      </Field>
    </FormDialog>
  );
}

/** Send payment reminder (Figma 1220:7454). */
export function ReminderDialog({ open, onClose, to, amount, onSent }: { open: boolean; onClose: () => void; to: string; amount: string; onSent?: () => void }) {
  const say = useToast();
  const [channel, setChannel] = useState("WhatsApp");
  const [msg, setMsg] = useState("");
  const text = msg || `Hi ${to}, your CAFCO bakery payment of ${amount} is overdue. Please arrange payment. Thank you!`;
  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title="Send payment reminder"
      sub={`Review the message before sending a reminder to ${to}.`}
      action="Send reminder"
      onDone={() => {
        onClose();
        onSent?.();
        say(`Reminder sent to ${to} on ${channel}`);
      }}
    >
      <Field label="Channel">
        <Select value={channel} onChange={setChannel} options={["WhatsApp", "SMS", "Email"]} />
      </Field>
      <Field label="Message">
        <textarea
          rows={3}
          value={text}
          onChange={(e) => setMsg(e.target.value)}
          className="w-full resize-none rounded-[10px] border border-[#dedbd3] bg-white px-[14px] py-3 text-[14px] text-[#2b2b2b] outline-none focus:border-[#fac02e] focus:ring-2 focus:ring-[#fac02e]/30"
        />
      </Field>
    </FormDialog>
  );
}

/** Schedule report email (Figma 1220:7486). */
export function ScheduleDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const say = useToast();
  const [email, setEmail] = useState("ameen@cafcobakery.in");
  const [freq, setFreq] = useState("Weekly • Monday");
  const [time, setTime] = useState("09:00");
  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title="Schedule report email"
      sub="Set up a recurring report for the manager account."
      action="Save schedule"
      onDone={() => {
        onClose();
        say(`Report email scheduled · ${freq.replace(" • ", ", ")}`);
      }}
    >
      <Field label="Email">
        <TextInput type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </Field>
      <Field label="Frequency">
        <Select value={freq} onChange={setFreq} options={["Daily", "Weekly • Monday", "Monthly • 1st"]} />
      </Field>
      <Field label="Delivery time">
        <TextInput type="time" value={time} onChange={(e) => setTime(e.target.value)} />
      </Field>
    </FormDialog>
  );
}
