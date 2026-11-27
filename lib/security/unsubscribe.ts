import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { automationSecret } from "@/lib/env";

// Signed one-click unsubscribe links (V1 scheme, kept so existing links and the export script stay valid):
// sig = base64url(HMAC-SHA256(AUTOMATION_HMAC_SECRET, "unsubscribe:" + id)).
// shortcut: reuses the automation secret with a domain prefix; rotating it invalidates sent links, so add a
// dedicated NEWSLETTER_SECRET if that secret is ever rotated routinely.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function sign(id: string, secret: string): string {
  return createHmac("sha256", secret).update(`unsubscribe:${id.toLowerCase()}`).digest("base64url");
}

export function unsubscribeSig(id: string): string {
  const secret = automationSecret();
  if (!secret) throw new Error("automation_hmac_unconfigured");
  return sign(id, secret);
}

export function verifyUnsubscribe(id: unknown, sig: unknown): id is string {
  const secret = automationSecret();
  if (!secret || typeof id !== "string" || typeof sig !== "string" || !UUID.test(id)) return false;
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(id, secret));
  return a.length === b.length && timingSafeEqual(a, b);
}
