import { z } from "zod";
import { email, honeypot, idempotencyKey, text, turnstileToken } from "./shared";

import { BUDGET_RANGES, SERVICE_INTERESTS } from "./contact-options";

export { BUDGET_RANGES, SERVICE_INTERESTS };

/** Contact form and discovery-call request (discoveryCall: true). Maps 1:1 to public.contact_submissions. */
export const contactSchema = z.object({
  name: text(120).min(2, "Tell us your name."),
  email,
  company: text(160).default(""),
  service: z.enum(SERVICE_INTERESTS).default("not-sure"),
  budget: z.enum(BUDGET_RANGES).default("undisclosed"),
  message: text(4000).min(20, "A couple of sentences helps us prepare (20+ characters)."),
  discoveryCall: z.boolean().default(false),
  /** Free text such as "Tue or Thu mornings, Europe/Berlin". Stored only for discovery calls. */
  preferredTimes: text(300).default(""),
  consent: z.boolean().optional(),
  company_website: honeypot,
  turnstileToken,
  idempotencyKey,
});

export type ContactInput = z.input<typeof contactSchema>;
export type Contact = z.output<typeof contactSchema>;
