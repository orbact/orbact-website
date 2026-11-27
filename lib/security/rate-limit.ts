import "server-only";
import { getDb } from "@/lib/supabase/server";

/** The limiter could not answer. Callers must reject (503), never let the request through. */
export class RateLimitUnavailable extends Error {
  constructor() {
    super("rate_limit_unavailable");
    this.name = "RateLimitUnavailable";
  }
}

/**
 * Fixed-window limit in Postgres (`rl_hit`). Resolves true while `key` is within `max` hits per window.
 * Throws ConfigError (Supabase unset) or RateLimitUnavailable (RPC failed): there is no fail-open path.
 */
export async function rateLimit(key: string, max: number, windowSeconds: number): Promise<boolean> {
  const { data, error } = await getDb().rpc("rl_hit", { p_key: key, p_max: max, p_window_seconds: windowSeconds });
  if (error) throw new RateLimitUnavailable();
  return data === true;
}
