import "server-only";
import { serverEnv } from "@/lib/env";

/**
 * Direct notification email through Resend's HTTP API, so new enquiries reach the founder even when n8n is off.
 * Off until RESEND_API_KEY, NOTIFY_EMAIL and NOTIFY_FROM are all set (NOTIFY_FROM must be on a domain verified in
 * Resend). Never throws: the database row stays the source of truth and n8n keeps working beside it.
 * Plain fetch, no SDK, to keep the dependency list short.
 */
export type Notice = { subject: string; text: string; replyTo?: string };

export function emailNotifyEnabled(): boolean {
  const env = serverEnv();
  return Boolean(env.RESEND_API_KEY && env.NOTIFY_EMAIL && env.NOTIFY_FROM);
}

export async function sendNotice(notice: Notice): Promise<boolean> {
  const env = serverEnv();
  if (!env.RESEND_API_KEY || !env.NOTIFY_EMAIL || !env.NOTIFY_FROM) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({
        from: env.NOTIFY_FROM,
        to: [env.NOTIFY_EMAIL],
        subject: notice.subject.slice(0, 200),
        text: notice.text,
        ...(notice.replyTo ? { reply_to: notice.replyTo } : {}),
      }),
      signal: AbortSignal.timeout(8_000),
      cache: "no-store",
    });
    if (!res.ok) console.error(`[notify] email ${res.status}`);
    return res.ok;
  } catch (e) {
    console.error(`[notify] email ${e instanceof Error ? e.name : "unknown"}`);
    return false;
  }
}

/** Plain-text body for a new enquiry. Values are the visitor's own text and go only to the founder's inbox. */
export function enquiryText(d: {
  id: string;
  name: string;
  email: string;
  company: string;
  service: string;
  budget: string;
  message: string;
  discoveryCall: boolean;
  preferredTimes: string;
}): string {
  return [
    d.discoveryCall ? "New discovery call request" : "New enquiry",
    "",
    `Name: ${d.name}`,
    `Email: ${d.email}`,
    `Company: ${d.company || "-"}`,
    `Service: ${d.service}`,
    `Budget: ${d.budget}`,
    ...(d.discoveryCall ? [`Preferred times: ${d.preferredTimes || "-"}`] : []),
    "",
    d.message,
    "",
    `Row: ${d.id}`,
  ].join("\n");
}
