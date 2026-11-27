import { createHash, createHmac, randomUUID } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { buildCsp, createNonce } from "./csp";
import { MAX_SKEW_MS, signAutomationPayload, verifyAutomationSignature } from "./hmac";
import { clientIp, saltedHash } from "./ip-hash";
import { isSameOrigin } from "./origin";
import { verifySanityWebhook } from "./sanity-webhook";
import { unsubscribeSig, verifyUnsubscribe } from "./unsubscribe";

afterEach(() => {
  vi.unstubAllEnvs();
});

const directive = (csp: string, name: string) => csp.split("; ").find((d) => d.startsWith(`${name} `)) ?? "";

describe("buildCsp", () => {
  it("is nonce-based and strict in production", () => {
    const csp = buildCsp({ nonce: "abc123", isDev: false });
    const script = directive(csp, "script-src");
    expect(script).toContain("'nonce-abc123'");
    expect(script).toContain("'strict-dynamic'");
    expect(script).not.toMatch(/unsafe-inline|unsafe-eval/);
    expect(directive(csp, "object-src")).toBe("object-src 'none'");
    expect(directive(csp, "base-uri")).toBe("base-uri 'none'");
    expect(directive(csp, "frame-ancestors")).toBe("frame-ancestors 'none'");
    expect(csp).toContain("upgrade-insecure-requests");
  });

  it("lets only the Studio frame the site, and only in draft mode", () => {
    const studio = "https://orbact.sanity.studio";
    expect(directive(buildCsp({ nonce: "n", isDev: false, studioOrigin: studio }), "frame-ancestors")).toBe("frame-ancestors 'none'");
    expect(directive(buildCsp({ nonce: "n", isDev: false, studioOrigin: studio, draftMode: true }), "frame-ancestors")).toBe(
      `frame-ancestors 'self' ${studio}`,
    );
  });

  it("allows eval only in dev (React refresh)", () => {
    expect(directive(buildCsp({ nonce: "n", isDev: true }), "script-src")).toContain("'unsafe-eval'");
  });

  it("creates fresh 128-bit nonces", () => {
    const a = createNonce();
    expect(Buffer.from(a, "base64")).toHaveLength(16);
    expect(createNonce()).not.toBe(a);
  });
});

describe("n8n HMAC (x-orbact-signature)", () => {
  const secret = "s".repeat(32);
  const body = JSON.stringify({ types: ["service", "work"] });
  const now = 1_790_000_000_000;

  it("accepts the exact format the live workflow sends: t=<ms>,v1=<hex of t.body>", () => {
    const sig = createHmac("sha256", secret).update(`${now}.${body}`).digest("hex");
    expect(verifyAutomationSignature(`t=${now},v1=${sig}`, body, secret, now)).toBe(true);
    expect(signAutomationPayload(body, secret, now)).toBe(`t=${now},v1=${sig}`);
  });

  it("rejects tampered bodies, wrong secrets, stale or future timestamps and junk", () => {
    const header = signAutomationPayload(body, secret, now);
    expect(verifyAutomationSignature(header, body + " ", secret, now)).toBe(false);
    expect(verifyAutomationSignature(header, body, "x".repeat(32), now)).toBe(false);
    expect(verifyAutomationSignature(header, body, secret, now + MAX_SKEW_MS + 1)).toBe(false);
    expect(verifyAutomationSignature(header, body, secret, now - MAX_SKEW_MS - 1)).toBe(false);
    expect(verifyAutomationSignature(header, body, secret, now + MAX_SKEW_MS)).toBe(true);
    expect(verifyAutomationSignature(header, body, undefined, now)).toBe(false);
    expect(verifyAutomationSignature(null, body, secret, now)).toBe(false);
    expect(verifyAutomationSignature("t=abc,v1=00", body, secret, now)).toBe(false);
    expect(verifyAutomationSignature(header.replace("v1=", "v1=0"), body, secret, now)).toBe(false);
  });
});

describe("Sanity webhook signature", () => {
  const secret = "sanity-secret-value";
  const body = JSON.stringify({ _type: "service", slug: "robotics" });
  const now = 1_790_000_000_000;
  // Computed independently, as @sanity/webhook does: base64url(HMAC-SHA256(secret, `${t}.${body}`)), t in ms.
  const sanityHeader = (t: number, b = body, s = secret) => `t=${t},v1=${createHmac("sha256", s).update(`${t}.${b}`).digest("base64url")}`;

  it("accepts a valid signature, with either separator the toolkit allows", () => {
    expect(verifySanityWebhook(sanityHeader(now), body, secret, now)).toBe(true);
    expect(verifySanityWebhook(sanityHeader(now).replace(",", ", "), body, secret, now)).toBe(true);
  });

  it("rejects tampering, wrong secret, expiry and hex-encoded signatures", () => {
    expect(verifySanityWebhook(sanityHeader(now), body.replace("robotics", "works"), secret, now)).toBe(false);
    expect(verifySanityWebhook(sanityHeader(now, body, "other"), body, secret, now)).toBe(false);
    expect(verifySanityWebhook(sanityHeader(now - MAX_SKEW_MS - 1), body, secret, now)).toBe(false);
    const hex = `t=${now},v1=${createHmac("sha256", secret).update(`${now}.${body}`).digest("hex")}`;
    expect(verifySanityWebhook(hex, body, secret, now)).toBe(false);
  });
});

describe("ip hashing", () => {
  it("takes the first hop, preferring Vercel's header", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": "203.0.113.9, 10.0.0.1" }))).toBe("203.0.113.9");
    expect(clientIp(new Headers({ "x-vercel-forwarded-for": "198.51.100.7", "x-forwarded-for": "1.1.1.1" }))).toBe("198.51.100.7");
    expect(clientIp(new Headers({ "x-real-ip": "192.0.2.4" }))).toBe("192.0.2.4");
    expect(clientIp(new Headers())).toBe("unknown");
  });

  it("is sha256(salt + value) and refuses to run unsalted", () => {
    vi.stubEnv("IP_HASH_SALT", "pepper-pepper-pepper");
    expect(saltedHash("203.0.113.9")).toBe(createHash("sha256").update("pepper-pepper-pepper203.0.113.9").digest("hex"));
    vi.stubEnv("IP_HASH_SALT", "");
    expect(() => saltedHash("203.0.113.9")).toThrow(/ip_hash_salt/);
  });
});

describe("isSameOrigin", () => {
  const post = (headers: Record<string, string>) => new Request("https://orbact.vercel.app/api/contact", { method: "POST", headers });

  it("accepts the site's own origins and the addressed host", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.orbact.com");
    vi.stubEnv("VERCEL_URL", "orbact-abc123.vercel.app");
    expect(isSameOrigin(post({ origin: "https://www.orbact.com", "sec-fetch-site": "same-origin" }))).toBe(true);
    expect(isSameOrigin(post({ origin: "https://orbact-abc123.vercel.app" }))).toBe(true);
    expect(isSameOrigin(post({ origin: "http://localhost:3000", host: "localhost:3000" }))).toBe(true);
  });

  it("rejects cross-site, missing and opaque origins", () => {
    expect(isSameOrigin(post({ origin: "https://evil.test", host: "orbact.vercel.app" }))).toBe(false);
    expect(isSameOrigin(post({ origin: "https://orbact.vercel.app", host: "orbact.vercel.app", "sec-fetch-site": "cross-site" }))).toBe(false);
    expect(isSameOrigin(post({ origin: "https://orbact.vercel.app", host: "orbact.vercel.app", "sec-fetch-site": "same-site" }))).toBe(false);
    expect(isSameOrigin(post({ host: "orbact.vercel.app" }))).toBe(false);
    expect(isSameOrigin(post({ origin: "null", host: "orbact.vercel.app" }))).toBe(false);
  });
});

describe("unsubscribe links", () => {
  it("verify only a signature made with the automation secret for that id", () => {
    vi.stubEnv("AUTOMATION_HMAC_SECRET", "a".repeat(32));
    const id = randomUUID();
    const sig = unsubscribeSig(id);
    expect(verifyUnsubscribe(id, sig)).toBe(true);
    expect(verifyUnsubscribe(id.toUpperCase(), sig)).toBe(true);
    expect(verifyUnsubscribe(randomUUID(), sig)).toBe(false);
    expect(verifyUnsubscribe("not-a-uuid", sig)).toBe(false);
    expect(verifyUnsubscribe(id, null)).toBe(false);
    vi.stubEnv("AUTOMATION_HMAC_SECRET", "");
    vi.stubEnv("N8N_HMAC_SECRET", "a".repeat(32)); // V1 name still accepted
    expect(verifyUnsubscribe(id, sig)).toBe(true);
    vi.stubEnv("N8N_HMAC_SECRET", "");
    expect(verifyUnsubscribe(id, sig)).toBe(false);
  });
});
