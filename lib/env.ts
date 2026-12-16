import "server-only";
import { z } from "zod";

// Server env, parsed on each call (cheap) so tests and late-provisioned values are always seen.
// Every key is optional so `next build` works before provisioning; a missing or malformed value reads as unset,
// and features that need it fail closed through the require* helpers below.

const str = z.string().trim().min(1).optional().catch(undefined);
const secret = z.string().trim().min(16).optional().catch(undefined);
const url = z.url({ protocol: /^https?$/ }).optional().catch(undefined);
const host = z.string().trim().regex(/^[a-z0-9.-]+(:\d+)?$/i).optional().catch(undefined);

const schema = z.object({
  NEXT_PUBLIC_SITE_URL: url,
  VERCEL_URL: host,
  VERCEL_BRANCH_URL: host,
  VERCEL_PROJECT_PRODUCTION_URL: host,
  // Vercel Marketplace injects both URL names and both key names; prefer the new secret key.
  SUPABASE_URL: url,
  NEXT_PUBLIC_SUPABASE_URL: url,
  SUPABASE_SECRET_KEY: str,
  SUPABASE_SERVICE_ROLE_KEY: str,
  SANITY_REVALIDATE_SECRET: secret,
  // V1 and the live n8n workflows call it N8N_HMAC_SECRET; CLAUDE.md calls it AUTOMATION_HMAC_SECRET.
  AUTOMATION_HMAC_SECRET: secret,
  N8N_HMAC_SECRET: secret,
  IP_HASH_SALT: secret,
  TURNSTILE_SECRET_KEY: str,
  // Assistant (Gemini via @ai-sdk/google, which reads GOOGLE_GENERATIVE_AI_API_KEY itself).
  GOOGLE_GENERATIVE_AI_API_KEY: str,
  CHAT_MODEL: z.string().trim().min(1).catch("gemini-3-flash-preview"),
  CHAT_FALLBACK_MODEL: z.string().trim().min(1).catch("gemini-3.1-flash-lite"),
  CHAT_DAILY_BUDGET_USD: z.coerce.number().min(0).catch(2),
  CHAT_DAILY_MESSAGE_CAP: z.coerce.number().int().min(0).catch(500),
  // USD per million tokens; 0 on the free tier. Spend is computed from these, so set them with a paid key.
  CHAT_PRICE_INPUT_PER_MTOK: z.coerce.number().min(0).catch(0),
  CHAT_PRICE_OUTPUT_PER_MTOK: z.coerce.number().min(0).catch(0),
  /** "true" while on the free tier: Gemini's terms bar serving EEA/UK/CH users from unpaid keys. */
  CHAT_FREE_TIER: z.enum(["true", "false"]).catch("true"),
  VERCEL_ENV: str,
  // Direct enquiry email (lib/notify/email.ts), so leads arrive even when n8n is off. All three or nothing.
  RESEND_API_KEY: str,
  NOTIFY_EMAIL: z.email().optional().catch(undefined),
  /** Sender, e.g. "Orbact <hello@orbact.com>"; its domain must be verified in Resend. */
  NOTIFY_FROM: str,
  /** Optional public booking page (Cal.com, Calendly). When set, the discovery-call form links to it. https only. */
  BOOKING_URL: z.url({ protocol: /^https$/ }).optional().catch(undefined),
});

export type ServerEnv = z.infer<typeof schema>;

export function serverEnv(): ServerEnv {
  return schema.parse(process.env);
}

/** A required server setting is missing. Routes map it to a generic 503; the message names the feature, never a value. */
export class ConfigError extends Error {
  constructor(readonly feature: "supabase" | "ip_hash_salt") {
    super(`${feature} is not configured`);
    this.name = "ConfigError";
  }
}

export function requireSupabase(): { url: string; key: string } {
  const env = serverEnv();
  const url = env.SUPABASE_URL ?? env.NEXT_PUBLIC_SUPABASE_URL;
  const key = env.SUPABASE_SECRET_KEY ?? env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new ConfigError("supabase");
  return { url, key };
}

export function requireIpHashSalt(): string {
  const salt = serverEnv().IP_HASH_SALT;
  if (!salt) throw new ConfigError("ip_hash_salt");
  return salt;
}

export function automationSecret(): string | undefined {
  const env = serverEnv();
  return env.AUTOMATION_HMAC_SECRET ?? env.N8N_HMAC_SECRET;
}

/** The site's own origins: canonical URL plus Vercel deployment, branch and production hosts. */
export function siteOrigins(): Set<string> {
  const env = serverEnv();
  const origins = new Set<string>();
  if (env.NEXT_PUBLIC_SITE_URL) origins.add(new URL(env.NEXT_PUBLIC_SITE_URL).origin);
  for (const h of [env.VERCEL_URL, env.VERCEL_BRANCH_URL, env.VERCEL_PROJECT_PRODUCTION_URL]) {
    if (h) origins.add(`https://${h.toLowerCase()}`);
  }
  return origins;
}
