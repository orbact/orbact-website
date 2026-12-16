import { after, type NextRequest } from "next/server";
import { enquiryText, sendNotice } from "@/lib/notify/email";
import { saltedHash } from "@/lib/security/ip-hash";
import { rateLimit } from "@/lib/security/rate-limit";
import { errorCode, fail, guardMutation, json, logError } from "@/lib/security/request";
import { getDb } from "@/lib/supabase/server";
import { contactSchema } from "@/lib/validation/contact";

export const runtime = "nodejs";

// The insert is the source of truth: a trigger enqueues the n8n job, so this succeeds whether or not n8n is up.
// With Resend set (lib/notify/email.ts) the founder also gets an email straight away, n8n or not.
export async function POST(request: NextRequest) {
  const g = await guardMutation(request, { route: "contact", schema: contactSchema, limit: { max: 5, windowSeconds: 600 } });
  if ("response" in g) return g.response;
  const d = g.data;

  try {
    const db = getDb();
    // The auto-reply goes to the typed address: cap per recipient so the form cannot mail-bomb someone. Same answer either way.
    if (!(await rateLimit(`contact-to:${saltedHash(d.email)}`, 3, 86_400))) return json({ ok: true }, 201);

    const { data, error } = await db
      .from("contact_submissions")
      .insert({
        name: d.name,
        email: d.email,
        company: d.company,
        service: d.service,
        budget: d.budget,
        message: d.message,
        discovery_call: d.discoveryCall,
        preferred_times: d.discoveryCall ? d.preferredTimes : "",
        ip_hash: g.ipHash,
        idempotency_key: d.idempotencyKey,
      })
      .select("id")
      .single();

    if (error?.code === "23505") {
      // Same idempotency key: a retry or double-click. Return the original row; the trigger did not fire twice.
      const existing = await db.from("contact_submissions").select("id").eq("idempotency_key", d.idempotencyKey).single();
      if (existing.data) return json({ ok: true, id: existing.data.id });
    }
    if (error || !data) {
      logError("contact", error?.code ?? "insert_failed");
      return fail(503, "unavailable");
    }
    // Straight to the founder's inbox as well, after the response, so the visitor never waits on email.
    after(() =>
      sendNotice({
        subject: `${d.discoveryCall ? "Discovery call" : "Enquiry"}: ${d.name}${d.company ? ` (${d.company})` : ""}`,
        text: enquiryText({ ...d, id: String(data.id) }),
        replyTo: d.email,
      }),
    );
    return json({ ok: true, id: data.id }, 201);
  } catch (e) {
    logError("contact", errorCode(e));
    return fail(503, "unavailable");
  }
}
