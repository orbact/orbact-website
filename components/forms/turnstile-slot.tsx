"use client";

/**
 * TODO(phase-4): Cloudflare Turnstile slot. Phase 4 renders the widget here (nonce'd script, loaded on first
 * interaction, "interaction-only" appearance) and calls onToken(token) / onToken("") on expiry.
 * Rendered only when NEXT_PUBLIC_TURNSTILE_SITE_KEY is set; until then the server skips verification too.
 */
export function TurnstileSlot({ onToken }: { onToken: (token: string) => void }) {
  void onToken; // wired in Phase 4
  if (!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) return null;
  return <div data-turnstile-slot="" className="min-h-[65px]" />;
}
