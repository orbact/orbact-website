import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { requireSupabase } from "@/lib/env";
import type { Database } from "./types";

let client: SupabaseClient<Database> | undefined;

/**
 * The only holder of the Supabase secret key; `server-only` makes any client import a build error.
 * Throws ConfigError while Supabase is unconfigured, which routes turn into a generic 503.
 */
export function getDb(): SupabaseClient<Database> {
  if (!client) {
    const { url, key } = requireSupabase();
    client = createClient<Database>(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
  }
  return client;
}
