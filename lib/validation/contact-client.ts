import * as z from "zod/mini";
import { BUDGET_RANGES, SERVICE_INTERESTS } from "./contact-options";

// Zod 4 otherwise probes `new Function` for speed, which the strict CSP (no 'unsafe-eval') blocks and reports.
z.config({ jitless: true });

/**
 * The contact form's in-browser copy of contactSchema (lib/validation/contact.ts), built on zod/mini so the page
 * ships a much smaller validator. Same rules and messages; contact-client.test.ts keeps the two in step.
 * The server still validates with the full schema: this one is only for instant feedback.
 */
const text = (max: number) => z.string().check(z.trim(), z.maxLength(max, `Keep this under ${max} characters.`));

export const contactClientSchema = z.object({
  name: text(120).check(z.minLength(2, "Tell us your name.")),
  email: z.pipe(
    z.string().check(z.trim(), z.toLowerCase(), z.maxLength(254, "Keep this under 254 characters.")),
    z.email("Enter a valid email address."),
  ),
  company: z._default(text(160), ""),
  service: z._default(z.enum(SERVICE_INTERESTS), "not-sure"),
  budget: z._default(z.enum(BUDGET_RANGES), "undisclosed"),
  message: text(4000).check(z.minLength(20, "A couple of sentences helps us prepare (20+ characters).")),
  discoveryCall: z._default(z.boolean(), false),
  preferredTimes: z._default(text(300), ""),
  consent: z.optional(z.boolean()),
  company_website: z.optional(z.string().check(z.maxLength(0))),
  turnstileToken: z.optional(z.string().check(z.maxLength(2048))),
  idempotencyKey: z.uuid(),
});
