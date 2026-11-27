import { z } from "zod";
import { email, honeypot, idempotencyKey, turnstileToken } from "./shared";

/** GDPR access/deletion request. n8n verifies ownership by emailing the address before anything is released or erased. */
export const dataRequestSchema = z.object({
  email,
  kind: z.enum(["access", "deletion"]),
  company_website: honeypot,
  turnstileToken,
  idempotencyKey,
});

export type DataRequestInput = z.input<typeof dataRequestSchema>;
