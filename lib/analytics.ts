import { track } from "@vercel/analytics";

/**
 * Custom events for Vercel Web Analytics. One place, a fixed list, and no
 * personal data: never pass a name, email, message or free text here.
 * Vercel shows custom events on plans that include them; elsewhere the
 * call is a no-op and the page works the same.
 */
type Events = {
  "Contact sent": { type: "message" | "discovery"; service: string };
  "Chat opened": Record<string, never>;
  "Newsletter signup": Record<string, never>;
};

export function trackEvent<K extends keyof Events>(name: K, props?: Events[K]) {
  try {
    track(name, props);
  } catch {
    // Analytics must never break the page.
  }
}
