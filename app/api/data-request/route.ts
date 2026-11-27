import type { NextRequest } from "next/server";
import { saltedHash } from "@/lib/security/ip-hash";
import { rateLimit } from "@/lib/security/rate-limit";
import { errorCode, fail, guardMutation, json, logError } from "@/lib/security/request";
import { getDb } from "@/lib/supabase/server";
import { dataRequestSchema } from "@/lib/validation/data-request";

export const runtime = "nodejs";

// GDPR access/deletion requests. n8n emails the address to verify ownership before anything is released or erased.
export async function POST(request: NextRequest) {
  const g = await guardMutation(request, { route: "data-request", schema: dataRequestSchema, limit: { max: 3, windowSeconds: 3600 } });
  if ("response" in g) return g.response;

  try {
    const db = getDb();
    if (!(await rateLimit(`data-request-to:${saltedHash(g.data.email)}`, 2, 86_400))) return json({ ok: true }, 202);

    const { error } = await db
      .from("data_requests")
      .insert({ email: g.data.email, kind: g.data.kind, ip_hash: g.ipHash, idempotency_key: g.data.idempotencyKey });
    // 23505: same idempotency key, already recorded.
    if (error && error.code !== "23505") {
      logError("data-request", error.code);
      return fail(503, "unavailable");
    }
    return json({ ok: true }, 202);
  } catch (e) {
    logError("data-request", errorCode(e));
    return fail(503, "unavailable");
  }
}
