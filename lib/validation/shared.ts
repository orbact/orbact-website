import { z } from "zod";

// Zod 4 otherwise probes `new Function` for speed, which the strict CSP (no 'unsafe-eval') blocks and reports.
z.config({ jitless: true });

// Shared by client forms (UX) and route handlers (authority). Limits mirror the database CHECK constraints.

export const email = z.string().trim().toLowerCase().max(254, "Keep this under 254 characters.").pipe(z.email("Enter a valid email address."));
export const text = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters.`);
/** Honeypot: hidden from people, so any value means a bot. The guard answers it before Zod runs. */
export const honeypot = z.string().max(0).optional();
export const turnstileToken = z.string().max(2048).optional();
/** Client-generated per submit (crypto.randomUUID()) so retries and double-clicks are idempotent. */
export const idempotencyKey = z.uuid();
