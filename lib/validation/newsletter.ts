import { z } from "zod";
import { email, honeypot, turnstileToken } from "./shared";

// Idempotent by address (unique email + request_newsletter_confirmation), so no idempotency key is needed.
export const newsletterSchema = z.object({
  email,
  company_website: honeypot,
  turnstileToken,
});

/** The emailed confirm token: 32 random bytes, base64url. */
export const confirmTokenSchema = z.string().regex(/^[\w-]{20,100}$/);

export type NewsletterInput = z.input<typeof newsletterSchema>;
