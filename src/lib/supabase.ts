import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// The URL and publishable key are public by design (Row Level Security protects
// the data). Vercel env vars override these; the fallbacks keep local builds working.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://pcnnamzplealqudkdhbc.supabase.co";
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_0anI0jUSuOrKHwgRgyOnkA_y6WoIGgJ";

let client: SupabaseClient | null = null;

/** Browser Supabase client (session kept in localStorage, picks up auth links from the URL). */
export function supabase(): SupabaseClient {
  if (!client) {
    client = createClient(url, key, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "implicit" },
    });
  }
  return client;
}
