import "server-only";
import { verifyTimestampedHmac } from "./hmac";

/**
 * Sanity GROQ-webhook signatures, per @sanity/webhook: `sanity-webhook-signature: t=<unix ms>,v1=<sig>`
 * where sig = base64url(HMAC-SHA256(secret, `${t}.${rawBody}`)). The toolkit sets no freshness window;
 * we add the same 5 minutes as n8n, and the n8n backstop sweep covers any webhook retried after that.
 */
export const SANITY_SIGNATURE_HEADER = "sanity-webhook-signature";

export function verifySanityWebhook(header: string | null, body: string, secret: string | undefined, now = Date.now()): boolean {
  return verifyTimestampedHmac(header, body, secret, "base64url", now);
}
