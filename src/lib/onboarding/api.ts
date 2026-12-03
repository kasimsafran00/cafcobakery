/**
 * Mock backend for onboarding.
 *
 * Every function here is async and shaped like a real API call so the screens
 * already handle loading and failure states. Replace the bodies with Supabase
 * calls (auth.signUp, insert into businesses / products / memberships, invite
 * emails) when the backend is set up — the screens should not need to change.
 */

const latency = (ms = 450) => new Promise((r) => setTimeout(r, ms));

export async function hashPassword(password: string): Promise<string> {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function createAccount(): Promise<void> {
  await latency();
}

export async function signIn(): Promise<void> {
  await latency();
}

export async function saveBusiness(): Promise<void> {
  await latency();
}

export async function importProducts(): Promise<void> {
  await latency(700);
}

export async function saveTeam(opts: { sendInvites: boolean }): Promise<void> {
  // Sending invitations (email/SMS) takes longer than just saving.
  await latency(opts.sendInvites ? 700 : 450);
}
