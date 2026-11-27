import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/** Header the n8n backstop signs with: `t=<unix ms>,v1=<hex HMAC-SHA256(secret, t + "." + body)>`. */
export const AUTOMATION_SIGNATURE_HEADER = "x-orbact-signature";
export const MAX_SKEW_MS = 5 * 60 * 1000;

// Shared by Sanity (base64url) and n8n (hex). Timestamps are milliseconds in both, matching the live workflows.
const HEADER = /^t=(\d{1,16})[, ]+v1=([A-Za-z0-9_-]{1,128})$/;

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

/** Verifies `t=<ms>,v1=<sig>` over `${t}.${body}` with HMAC-SHA256, constant-time, within a 5-minute window. */
export function verifyTimestampedHmac(
  header: string | null,
  body: string,
  secret: string | undefined,
  encoding: "hex" | "base64url",
  now = Date.now(),
): boolean {
  if (!header || !secret) return false;
  const match = HEADER.exec(header.trim());
  if (!match) return false;
  const [, t, sig] = match as unknown as [string, string, string];
  if (Math.abs(now - Number(t)) > MAX_SKEW_MS) return false;
  const expected = createHmac("sha256", secret).update(`${t}.${body}`).digest(encoding);
  return safeEqual(sig, expected);
}

export function verifyAutomationSignature(header: string | null, body: string, secret: string | undefined, now = Date.now()) {
  return verifyTimestampedHmac(header, body, secret, "hex", now);
}

/** Header value for site → n8n calls and tests. */
export function signAutomationPayload(body: string, secret: string, t = Date.now()): string {
  return `t=${t},v1=${createHmac("sha256", secret).update(`${t}.${body}`).digest("hex")}`;
}
