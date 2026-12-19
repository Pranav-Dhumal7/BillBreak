import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Server-only Supabase client using the service role key.
 * The key must never be exposed to the browser. Returns null when the
 * Supabase variables are missing, so callers can show a clear error.
 */
let cachedClient: SupabaseClient | null = null;
let cachedFor = "";

export function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceKey) return null;

  const signature = `${url}\u0000${serviceKey}`;
  if (!cachedClient || cachedFor !== signature) {
    cachedClient = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    cachedFor = signature;
  }
  return cachedClient;
}
