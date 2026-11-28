import { z } from "zod";
import { turnstileToken } from "./shared";

// CLAUDE.md › Security rules: 1,000 characters per message, 20 turns per session.
export const CHAT_MAX_INPUT = 1000;
export const CHAT_MAX_TURNS = 20;

export const chatSchema = z.object({
  /** Client-generated per browser tab (crypto.randomUUID()); the server binds limits and Turnstile to it. */
  sessionId: z.uuid(),
  message: z.string().trim().min(1).max(CHAT_MAX_INPUT),
  turnstileToken,
});

export type ChatInput = z.input<typeof chatSchema>;
