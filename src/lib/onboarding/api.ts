/**
 * Onboarding backend: Supabase Auth for accounts, Postgres tables
 * (profiles, businesses, products, team_members) for everything the owner
 * enters. Row Level Security keeps each owner to their own rows.
 * See /supabase/schema.sql.
 */
import { supabase } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";
import type { Business, Employee, OnboardingState, Product, ProductsSource } from "./types";
import { EMPTY_STATE } from "./types";

export class ApiError extends Error {
  code?: string;
  /** Seconds until Supabase allows another code to be sent (rate limits). */
  retryAfter?: number;
  constructor(message: string, code?: string, retryAfter?: number) {
    super(message);
    this.code = code;
    this.retryAfter = retryAfter;
  }
}

const isEmail = (c: string) => c.includes("@");
/** Contacts are stored as bare 10-digit Indian mobiles; Supabase wants E.164. */
const e164 = (c: string) => (c.startsWith("+") ? c : `+91${c.replace(/\D/g, "").slice(-10)}`);
/** Supabase auth credentials for an email or a mobile number. */
const cred = (c: string) => (isEmail(c) ? { email: c } : { phone: e164(c) });
const callbackUrl = () => `${window.location.origin}/auth/callback`;

function friendly(e: { message?: string; code?: string; status?: number } | null, fallback: string): never {
  const m = (e?.message ?? "").toLowerCase();
  if (m.includes("phone") && (m.includes("disabled") || m.includes("provider") || m.includes("not enabled") || m.includes("unsupported")))
    throw new ApiError("Sign-up by mobile number needs SMS, which CAFCO hasn't switched on yet. Please use your email or Google for now.", "phone");
  const wait = m.match(/after (\d+) seconds?/);
  if (wait) throw new ApiError(`For security, a new code can be sent in ${wait[1]} seconds.`, "rate", Number(wait[1]));
  if (m.includes("error sending") && (m.includes("sms") || m.includes("otp") || m.includes("phone")))
    throw new ApiError("The SMS didn't go through. This is usually the phone network or our SMS service, not you. Try again, or use your email instead.", "sms");
  if (m.includes("error sending") && m.includes("email"))
    throw new ApiError("The email didn't go through. Check the address, then try again in a minute.", "email-send");
  if (m.includes("phone not confirmed")) throw new ApiError("Confirm your number first: sign up again with it and type the SMS code.", "unconfirmed");
  if (m.includes("already registered") && m.includes("phone")) throw new ApiError("An account with this mobile number already exists. Sign in instead.", "exists");
  if (m.includes("already registered") || m.includes("already been registered")) throw new ApiError("An account with this email already exists. Sign in instead.", "exists");
  if (m.includes("invalid login")) throw new ApiError("Those sign-in details and password don't match. Check them, or use Forgot password.", "invalid");
  if (m.includes("email not confirmed")) throw new ApiError("Confirm your email first: open the link we sent you, then sign in.", "unconfirmed");
  if (m.includes("expired") || m.includes("invalid") && m.includes("otp")) throw new ApiError("That code is wrong or has expired. Check it, or send a new one.", "otp");
  if (m.includes("rate limit") || e?.status === 429) throw new ApiError("Too many codes asked for. Wait a minute, then try again.", "rate", 60);
  if (m.includes("password")) throw new ApiError(e?.message ?? fallback, "password");
  if (e?.code === "42501" || m.includes("permission denied") || m.includes("row-level security"))
    throw new ApiError("CAFCO's database isn't set up to let you in yet. Please tell the CAFCO team (database permissions are missing).", "setup");
  if (e?.code === "23503" && m.includes("owner_id"))
    throw new ApiError("Your account profile is missing. Sign out, sign in again, and tell the CAFCO team if it keeps happening.", "setup");
  if (m.includes("fetch")) throw new ApiError("Can't reach CAFCO right now. Check your internet and try again.", "network");
  throw new ApiError(e?.message || fallback);
}

async function userId(): Promise<string> {
  const { data } = await supabase().auth.getSession();
  const id = data.session?.user.id;
  if (!id) throw new ApiError("Your session has ended. Sign in again to keep going.", "signed-out");
  return id;
}

async function businessId(): Promise<string> {
  const uid = await userId();
  const { data, error } = await supabase().from("businesses").select("id").eq("owner_id", uid).maybeSingle();
  if (error) friendly(error, "Couldn't load your bakery.");
  if (!data) throw new ApiError("Add your bakery details first.", "no-business");
  return data.id as string;
}

/* ───────── Accounts ───────── */

/** Creates the owner account. `needsVerify` is false when email confirmation is turned off in Supabase. */
export async function createAccount(v: { name: string; contact: string; password: string }): Promise<{ needsVerify: boolean }> {
  const { data, error } = isEmail(v.contact)
    ? await supabase().auth.signUp({
        email: v.contact,
        password: v.password,
        options: { data: { full_name: v.name }, emailRedirectTo: callbackUrl() },
      })
    : await supabase().auth.signUp({
        phone: e164(v.contact),
        password: v.password,
        options: { data: { full_name: v.name }, channel: "sms" },
      });
  if (error) friendly(error, "Couldn't create your account.");
  // Supabase hides "already exists" when confirmation is on: the user comes back with no identities.
  if (data.user && data.user.identities && data.user.identities.length === 0) {
    throw new ApiError(`An account with this ${isEmail(v.contact) ? "email" : "mobile number"} already exists. Sign in instead.`, "exists");
  }
  return { needsVerify: !data.session };
}

/** Checks the 6-digit sign-up code from the confirmation email or SMS. */
export async function verifyCode(contact: string, token: string): Promise<void> {
  const { error } = isEmail(contact)
    ? await supabase().auth.verifyOtp({ email: contact, token, type: "email" })
    : await supabase().auth.verifyOtp({ phone: e164(contact), token, type: "sms" });
  if (error) friendly(error, "Couldn't check that code.");
}

export async function resendCode(contact: string): Promise<void> {
  const { error } = isEmail(contact)
    ? await supabase().auth.resend({ type: "signup", email: contact, options: { emailRedirectTo: callbackUrl() } })
    : await supabase().auth.resend({ type: "sms", phone: e164(contact) });
  if (error) friendly(error, "Couldn't send a new code.");
}

export async function signIn(contact: string, password: string): Promise<OnboardingState> {
  const { error } = await supabase().auth.signInWithPassword({ ...cred(contact), password });
  if (error) friendly(error, "Couldn't sign you in.");
  return loadState();
}

export async function signInWithGoogle(): Promise<void> {
  const { error } = await supabase().auth.signInWithOAuth({ provider: "google", options: { redirectTo: callbackUrl() } });
  if (error) {
    if ((error.message ?? "").toLowerCase().includes("not enabled")) throw new ApiError("Google sign-in isn't switched on in Supabase yet.", "provider");
    friendly(error, "Couldn't open Google sign-in.");
  }
}

/** Email: sends a reset link. Mobile: texts a 6-digit sign-in code (checked with verifyResetCode on /reset-password). */
export async function sendPasswordReset(contact: string): Promise<void> {
  if (!isEmail(contact)) {
    const { error } = await supabase().auth.signInWithOtp({ phone: e164(contact), options: { shouldCreateUser: false } });
    if (error) {
      if ((error.message ?? "").toLowerCase().includes("not found") || (error.message ?? "").toLowerCase().includes("signups not allowed"))
        throw new ApiError("There's no account with this mobile number. Sign up instead.", "missing");
      friendly(error, "Couldn't send the reset code.");
    }
    return;
  }
  const { error } = await supabase().auth.resetPasswordForEmail(contact, { redirectTo: `${callbackUrl()}?next=/reset-password` });
  if (error) friendly(error, "Couldn't send the reset email.");
}

/** Signs a mobile owner in with the SMS code from Forgot password, so they can pick a new password. */
export async function verifyResetCode(contact: string, token: string): Promise<void> {
  const { error } = await supabase().auth.verifyOtp({ phone: e164(contact), token, type: "sms" });
  if (error) friendly(error, "Couldn't check that code.");
}

export async function updatePassword(password: string): Promise<void> {
  const { error } = await supabase().auth.updateUser({ password });
  if (error) friendly(error, "Couldn't change your password.");
}

export async function hasSession(): Promise<boolean> {
  const { data } = await supabase().auth.getSession();
  return !!data.session;
}

export async function signOut(): Promise<void> {
  await supabase().auth.signOut().catch(() => undefined);
}

/** Creates the owner's profile row if it's missing (e.g. they signed up before the database was set up). */
async function ensureProfile(user: User): Promise<void> {
  const meta = user.user_metadata ?? {};
  const { error } = await supabase()
    .from("profiles")
    .upsert(
      { id: user.id, full_name: meta.full_name || meta.name || "", contact: user.email ?? user.phone ?? null },
      { onConflict: "id", ignoreDuplicates: true },
    );
  if (error) friendly(error, "Couldn't set up your account.");
}

/** Rebuilds the onboarding state from the database for the signed-in owner. */
export async function loadState(): Promise<OnboardingState> {
  const sb = supabase();
  const { data: s } = await sb.auth.getSession();
  const user = s.session?.user;
  if (!user) throw new ApiError("Your session has ended. Sign in again to keep going.", "signed-out");

  const { data: profile, error: pe } = await sb.from("profiles").select("*").eq("id", user.id).maybeSingle();
  if (pe) friendly(pe, "Couldn't load your account.");
  if (!profile) await ensureProfile(user);
  const { data: biz, error: be } = await sb.from("businesses").select("*").eq("owner_id", user.id).maybeSingle();
  if (be) friendly(be, "Couldn't load your bakery.");

  let products: Product[] = [];
  let team: Employee[] = [];
  let source: ProductsSource | null = null;
  if (biz) {
    const [{ data: pr, error: pre }, { data: tm, error: tme }] = await Promise.all([
      sb.from("products").select("*").eq("business_id", biz.id).order("created_at"),
      sb.from("team_members").select("*").eq("business_id", biz.id).order("created_at"),
    ]);
    if (pre) friendly(pre, "Couldn't load your products.");
    if (tme) friendly(tme, "Couldn't load your team.");
    products = (pr ?? []).map((p) => ({
      name: p.name,
      category: p.category,
      unit: p.unit,
      wholesaleRate: p.wholesale_rate_paise,
      purchaseRate: p.purchase_rate_paise,
      batchNo: p.batch_no,
      quantity: Number(p.quantity),
      expiryDate: p.expiry_date,
    }));
    source = (pr?.[0]?.source as ProductsSource | undefined) ?? null;
    team = (tm ?? []).map((t) => ({ id: t.id, name: t.name, contact: t.contact, role: t.role }));
  }

  const meta = user.user_metadata ?? {};
  const teamStatus = profile?.team_status as OnboardingState["teamDone"];
  return {
    ...EMPTY_STATE,
    account: {
      name: profile?.full_name || meta.full_name || meta.name || user.email?.split("@")[0] || "Owner",
      contact: user.email ?? (user.phone ? user.phone.replace(/\D/g, "").slice(-10) : ""),
      passwordHash: "",
      createdAt: user.created_at,
      verified: true,
    },
    business: biz ? { name: biz.name, kind: biz.kind, city: biz.city, pin: biz.pin, gstin: biz.gstin ?? "" } : null,
    // Products count as done once there are rows, or once the team step was reached (they skipped products).
    products: biz && (products.length || teamStatus) ? { items: products, source, fileName: null, skipped: products.length === 0 } : null,
    team,
    teamDone: teamStatus ?? null,
    completedAt: profile?.completed_at ?? null,
  };
}

/* ───────── Onboarding steps ───────── */

export async function saveBusiness(b: Business): Promise<void> {
  const uid = await userId();
  const save = () =>
    supabase()
      .from("businesses")
      .upsert({ owner_id: uid, name: b.name, kind: b.kind, city: b.city, pin: b.pin, gstin: b.gstin || null }, { onConflict: "owner_id" });
  let { error } = await save();
  if (error?.code === "23503") {
    // No profile row yet: create it, then try once more.
    const { data } = await supabase().auth.getSession();
    if (data.session) await ensureProfile(data.session.user);
    ({ error } = await save());
  }
  if (error) friendly(error, "Couldn't save your bakery.");
}

/** Replaces the owner's products with `items` (empty when they skip). */
export async function importProducts(items: Product[], source: ProductsSource | null): Promise<void> {
  const bid = await businessId();
  const sb = supabase();
  const { error: de } = await sb.from("products").delete().eq("business_id", bid);
  if (de) friendly(de, "Couldn't save your products.");
  if (!items.length) return;
  const rows = items.map((p) => ({
    business_id: bid,
    name: p.name,
    category: p.category ?? "",
    unit: p.unit ?? "",
    wholesale_rate_paise: Math.round(p.wholesaleRate),
    purchase_rate_paise: p.purchaseRate === null ? null : Math.round(p.purchaseRate),
    batch_no: p.batchNo ?? "",
    quantity: p.quantity,
    expiry_date: p.expiryDate,
    source,
  }));
  for (let i = 0; i < rows.length; i += 500) {
    const { error } = await sb.from("products").insert(rows.slice(i, i + 500));
    if (error) friendly(error, "Couldn't save your products.");
  }
}

/** Replaces the team list and records how the owner finished the team step. */
export async function saveTeam(team: Employee[], status: "invited" | "saved" | "skipped"): Promise<void> {
  const bid = await businessId();
  const uid = await userId();
  const sb = supabase();
  const { error: de } = await sb.from("team_members").delete().eq("business_id", bid);
  if (de) friendly(de, "Couldn't save your team.");
  if (team.length) {
    const now = new Date().toISOString();
    const { error } = await sb.from("team_members").insert(
      team.map((t) => ({ business_id: bid, name: t.name, contact: t.contact, role: t.role, invited_at: status === "invited" ? now : null })),
    );
    if (error) friendly(error, "Couldn't save your team.");
  }
  const { error: pe } = await sb.from("profiles").update({ team_status: status }).eq("id", uid);
  if (pe) friendly(pe, "Couldn't save your team.");
}

export async function completeOnboarding(): Promise<void> {
  const uid = await userId();
  const { error } = await supabase().from("profiles").update({ completed_at: new Date().toISOString() }).eq("id", uid).is("completed_at", null);
  if (error) friendly(error, "Couldn't finish setup.");
}

export const retryAfter = (e: unknown) => (e instanceof ApiError ? e.retryAfter : undefined);
export const errorCode = (e: unknown) => (e instanceof ApiError ? e.code : undefined);
export const errorText = (e: unknown) => (e instanceof ApiError ? e.message : "Something went wrong. Try again.");
