"use client";

import { useState } from "react";
import { Field, FieldRow, FlowButton, FlowCard, FlowPage, ReviewCard, TextInput, Workspace, useDone } from "@/components/app/flow";

/** Change password (Figma 1220:5102). */
export default function ChangePassword() {
  const [cur, setCur] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [err, setErr] = useState("");
  const { finish, dialog } = useDone("/settings");

  return (
    <FlowPage
      title="Change password"
      sub="Keep your account secure"
      search="Search settings..."
      back="/settings"
      onSubmit={() => {
        if (next.length < 12) return setErr("Use at least 12 characters.");
        if (next !== again) return setErr("The new passwords don't match.");
        setErr("");
        finish("Password updated", "Use your new password the next time you sign in.");
      }}
      footer={
        <>
          <FlowButton href="/settings">Cancel</FlowButton>
          <FlowButton primary type="submit">
            Update password
          </FlowButton>
        </>
      }
    >
      <Workspace>
        <FlowCard title="Update password">
          <FieldRow>
            <Field label="Current password">
              <TextInput type="password" required autoComplete="current-password" value={cur} onChange={(e) => setCur(e.target.value)} />
            </Field>
            <Field label="New password">
              <TextInput type="password" required autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} />
            </Field>
          </FieldRow>
          <Field label="Confirm password">
            <TextInput type="password" required autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} />
          </Field>
          {err && (
            <p role="alert" className="text-[13px] font-semibold text-[#c62828]">
              {err}
            </p>
          )}
        </FlowCard>
        <ReviewCard title="Before you continue" note="Use a unique password with at least 12 characters." />
      </Workspace>
      {dialog}
    </FlowPage>
  );
}
