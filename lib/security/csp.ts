type CspInput = {
  nonce: string;
  isDev: boolean;
  /** Origin of the hosted Sanity Studio; allowed to frame the site only in draft mode. */
  studioOrigin?: string | undefined;
  draftMode?: boolean;
};

/** Strict nonce-based CSP. Scripts need the per-request nonce; 'strict-dynamic' lets them load their own chunks. */
export function buildCsp({ nonce, isDev, studioOrigin, draftMode = false }: CspInput): string {
  const sanity = "https://*.api.sanity.io wss://*.api.sanity.io";
  const turnstile = "https://challenges.cloudflare.com";
  const directives: Record<string, string> = {
    "default-src": "'self'",
    "script-src": `'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    // next/image, Radix and React style props emit style attributes; scripts stay nonce-only.
    "style-src": "'self' 'unsafe-inline'",
    "img-src": "'self' data: blob: https://cdn.sanity.io",
    "media-src": "'self' blob: https://cdn.sanity.io",
    "font-src": "'self'",
    "connect-src": `'self' ${sanity}${isDev ? " ws://localhost:* ws://127.0.0.1:*" : ""}`,
    "frame-src": turnstile,
    "worker-src": "'self' blob:",
    "object-src": "'none'",
    "base-uri": "'none'",
    "form-action": "'self'",
    "frame-ancestors": draftMode && studioOrigin ? `'self' ${studioOrigin}` : "'none'",
    "manifest-src": "'self'",
  };
  const csp = Object.entries(directives).map(([k, v]) => `${k} ${v}`);
  if (!isDev) csp.push("upgrade-insecure-requests");
  return csp.join("; ");
}

/** 128-bit random nonce, base64. */
export function createNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes));
}
