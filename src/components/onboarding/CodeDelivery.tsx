"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/components/ui/cn";
import * as api from "@/lib/onboarding/api";

/** Supabase lets a new code go out once every 60 seconds. */
export const RESEND_WAIT = 60;

type Status = "sent" | "sending" | "failed";

/**
 * Shows where a sign-up / reset code went and every delivery state:
 * sent (with time), sending, failed (reason + Try again), the resend countdown,
 * and, for SMS, a way to switch to email when texts aren't arriving.
 */
export function CodeDelivery({
  channel,
  target,
  resend,
  fallbackHref,
  onResent,
}: {
  channel: "sms" | "email";
  target: string;
  resend: () => Promise<void>;
  /** Where "Use email instead" goes (SMS only). */
  fallbackHref?: string;
  onResent?: () => void;
}) {
  const [status, setStatus] = useState<Status>("sent");
  const [sentAt, setSentAt] = useState(() => new Date());
  const [seconds, setSeconds] = useState(RESEND_WAIT);
  const [error, setError] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  const [help, setHelp] = useState(false);
  const sms = channel === "sms";

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  async function send() {
    setStatus("sending");
    setError(null);
    setTries((n) => n + 1);
    try {
      await resend();
      setStatus("sent");
      setSentAt(new Date());
      setSeconds(RESEND_WAIT);
      onResent?.();
    } catch (err) {
      setStatus("failed");
      setError(api.errorText(err));
      setSeconds(api.retryAfter(err) ?? 0);
    }
  }

  const time = sentAt.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  const clock = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  const showFallback = sms && fallbackHref && (status === "failed" || tries >= 2 || help);

  return (
    <div className="flex flex-col gap-2 text-xs" aria-live="polite">
      <div
        className={cn(
          "flex items-start gap-2 rounded-xl border px-3 py-2.5",
          status === "sent" && "border-[#bfe3cd] bg-[#eaf6ef] text-success",
          status === "sending" && "border-[#f0dfa8] bg-[#fff6dc] text-[#5c4300]",
          status === "failed" && "border-[#f3c2bd] bg-danger-soft text-[#8e1c1c]",
        )}
        role={status === "failed" ? "alert" : "status"}
      >
        <span
          aria-hidden
          className={cn(
            "mt-[3px] size-2 shrink-0 rounded-full",
            status === "sent" && "bg-success",
            status === "sending" && "animate-pulse bg-[#d99a00]",
            status === "failed" && "bg-danger",
          )}
        />
        <span className="flex-1">
          {status === "sent" && (
            <>
              {tries > 0 ? "New code sent" : "Code sent"} {sms ? "by SMS" : "by email"} to <b>{target}</b> at {time}.
              {tries > 0 && " Use the newest code: older ones stop working."}
            </>
          )}
          {status === "sending" && <>Sending a new code to {target}…</>}
          {status === "failed" && (
            <>
              <b>Couldn’t send the code.</b> {error}
            </>
          )}
        </span>
      </div>

      <div className="flex items-center justify-between">
        {status === "sending" ? (
          <span className="text-cocoa">Sending…</span>
        ) : seconds > 0 ? (
          <span className="text-cocoa">
            {status === "failed" ? "Try again" : "Didn’t get it? Resend"} in {clock}
          </span>
        ) : (
          <button type="button" onClick={send} className="font-semibold text-link hover:underline">
            {status === "failed" ? "Try again" : "Resend code"}
          </button>
        )}
        <button type="button" className="font-semibold text-link hover:underline" onClick={() => setHelp((h) => !h)}>
          {sms ? "No SMS?" : "No email?"}
        </button>
      </div>

      {help && (
        <p className="rounded-xl bg-field px-3 py-2.5 text-cocoa">
          {sms
            ? `Texts can take up to a minute. Check that ${target} is right and the phone has signal, then tap Resend when the timer ends.`
            : "Emails can take a minute. Check Spam or Promotions, then tap Resend when the timer ends."}
        </p>
      )}

      {showFallback && (
        <p className="text-cocoa">
          Still nothing?{" "}
          <Link href={fallbackHref!} className="font-semibold text-link hover:underline">
            Use your email instead
          </Link>
        </p>
      )}
    </div>
  );
}
