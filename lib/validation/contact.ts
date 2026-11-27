import { z } from "zod";
import { email, honeypot, idempotencyKey, text, turnstileToken } from "./shared";

export const SERVICE_INTERESTS = ["robotics", "agentic-ai", "ai-automation", "custom-ai-engineering", "not-sure"] as const;
export const BUDGET_RANGES = ["undisclosed", "under-5k", "5k-15k", "15k-50k", "50k-plus"] as const;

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
