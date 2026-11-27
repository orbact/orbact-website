import { randomBytes } from "node:crypto";
import type { NextRequest } from "next/server";
import { saltedHash } from "@/lib/security/ip-hash";
import { rateLimit } from "@/lib/security/rate-limit";
import { errorCode, fail, guardMutation, json, logError } from "@/lib/security/request";
import { getDb } from "@/lib/supabase/server";
import { newsletterSchema } from "@/lib/validation/newsletter";

export const runtime = "nodejs";

// Double opt-in: the RPC stores the token's hash and queues the raw token for n8n's confirmation email.
// The answer is identical whether or not the address was already subscribed (no enumeration).
export async function POST(request: NextRequest) {
  const g = await guardMutation(request, { route: "newsletter", schema: newsletterSchema, limit: { max: 5, windowSeconds: 3600 } });
  if ("response" in g) return g.response;

  try {
    const db = getDb();
    // Per-recipient cooldown so rotating IPs cannot flood one inbox.
    if (!(await rateLimit(`newsletter-to:${saltedHash(g.data.email)}`, 2, 86_400))) return json({ ok: true }, 202);

    const token = randomBytes(32).toString("base64url");
    const { error } = await db.rpc("request_newsletter_confirmation", { p_email: g.data.email, p_token: token, p_ip_hash: g.ipHash });
    if (error) {
      logError("newsletter", error.code);
      return fail(503, "unavailable");
    }
    return json({ ok: true }, 202);
  } catch (e) {
    logError("newsletter", errorCode(e));
    return fail(503, "unavailable");
  }
}
