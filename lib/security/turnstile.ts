import "server-only";
import { serverEnv } from "@/lib/env";

const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export type TurnstileResult = { success: boolean; skipped?: true };

/**
 * Server-side Turnstile check. Any network error or unexpected answer is a failure.
 * shortcut: without TURNSTILE_SECRET_KEY the check is skipped so forms work before keys exist; set it before launch.
 */
export async function verifyTurnstile(token: string, ip: string): Promise<TurnstileResult> {
  const secret = serverEnv().TURNSTILE_SECRET_KEY;
  if (!secret) return { success: true, skipped: true };
  if (!token || token.length > 2048) return { success: false };

  const form = new URLSearchParams({ secret, response: token });
  if (ip !== "unknown") form.set("remoteip", ip);
  try {
    const res = await fetch(SITEVERIFY, { method: "POST", body: form, cache: "no-store", signal: AbortSignal.timeout(5000) });
    if (!res.ok) return { success: false };
    const body = (await res.json()) as { success?: unknown };
    return { success: body.success === true };
  } catch {
    return { success: false };
  }
}
