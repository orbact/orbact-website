import { createHmac, randomUUID } from "node:crypto";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Route contracts with a fake Supabase client: no network, no database.
const h = vi.hoisted(() => ({
  rpc: vi.fn(),
  inserts: [] as { table: string; row: Record<string, unknown> }[],
  insertResult: vi.fn(),
  existing: vi.fn(),
  getDb: vi.fn(),
  revalidateTag: vi.fn(),
  afterQueue: [] as (() => unknown)[],
}));

vi.mock("@/lib/supabase/server", () => ({ getDb: h.getDb }));
vi.mock("next/cache", () => ({ revalidateTag: h.revalidateTag }));
vi.mock("@/lib/ai/kb", () => ({ reindexKnowledge: async () => 42 }));
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  after: (fn: () => unknown) => h.afterQueue.push(fn),
}));

const fakeDb = {
  rpc: h.rpc,
  from: (table: string) => ({
    insert: (row: Record<string, unknown>) => {
      h.inserts.push({ table, row });
      const result = Promise.resolve(h.insertResult(table));
      return Object.assign(result, { select: () => ({ single: () => result }) });
    },
    select: () => ({ eq: () => ({ single: () => Promise.resolve(h.existing()) }) }),
  }),
};

const SITE = "https://orbact.vercel.app";
const SALT = "pepper-pepper-pepper";
let limited: string[] = [];

function jsonPost(path: string, body: unknown, headers: Record<string, string> = {}) {
  return new NextRequest(`${SITE}${path}`, {
    method: "POST",
    headers: { origin: SITE, host: "orbact.vercel.app", "content-type": "application/json", "x-forwarded-for": "203.0.113.9", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}
const formPost = (path: string, form: Record<string, string>, headers: Record<string, string> = {}) =>
  new NextRequest(`${SITE}${path}`, {
    method: "POST",
    headers: { origin: SITE, host: "orbact.vercel.app", "content-type": "application/x-www-form-urlencoded", ...headers },
    body: new URLSearchParams(form).toString(),
  });

beforeEach(() => {
  vi.stubEnv("IP_HASH_SALT", SALT);
  vi.stubEnv("TURNSTILE_SECRET_KEY", "");
  limited = [];
  h.inserts.length = 0;
  h.afterQueue.length = 0;
  h.getDb.mockReset().mockReturnValue(fakeDb);
  h.insertResult.mockReset().mockReturnValue({ data: { id: "11111111-1111-4111-8111-111111111111" }, error: null });
  h.existing.mockReset().mockReturnValue({ data: { id: "22222222-2222-4222-8222-222222222222" }, error: null });
  h.revalidateTag.mockReset();
  h.rpc.mockReset().mockImplementation(async (fn: string, args: Record<string, unknown>) =>
    fn === "rl_hit" ? { data: !limited.some((p) => String(args.p_key).startsWith(p)), error: null } : { data: true, error: null },
  );
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("POST /api/contact", async () => {
  const { POST } = await import("./contact/route");
  const body = () => ({
    name: "Ada Lovelace",
    email: "Ada@Example.com",
    company: "Engines Ltd",
    service: "robotics",
    message: "We would like to automate our intake process.",
    discoveryCall: false,
    preferredTimes: "ignored unless a call is requested",
    idempotencyKey: randomUUID(),
  });

  it("stores the submission and returns its id", async () => {
    const res = await POST(jsonPost("/api/contact", body()));
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({ ok: true, id: "11111111-1111-4111-8111-111111111111" });
    const { table, row } = h.inserts[0]!;
    expect(table).toBe("contact_submissions");
    expect(row).toMatchObject({ name: "Ada Lovelace", email: "ada@example.com", service: "robotics", budget: "undisclosed", discovery_call: false, preferred_times: "" });
    expect(row.ip_hash).toMatch(/^[0-9a-f]{64}$/);
    expect(JSON.stringify(row)).not.toContain("203.0.113.9");
  });

  it("returns the original id for a repeated idempotency key", async () => {
    h.insertResult.mockReturnValue({ data: null, error: { code: "23505" } });
    const res = await POST(jsonPost("/api/contact", body()));
    expect(await res.json()).toEqual({ ok: true, id: "22222222-2222-4222-8222-222222222222" });
  });

  it("silently stops after 3 submissions to one recipient a day", async () => {
    limited = ["contact-to:"];
    const res = await POST(jsonPost("/api/contact", body()));
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({ ok: true });
    expect(h.inserts).toHaveLength(0);
  });

  it("fails closed with a generic 503, logging codes only", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    h.insertResult.mockReturnValue({ data: null, error: { code: "23514", message: "violates check for ada@example.com" } });
    const res = await POST(jsonPost("/api/contact", body()));
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ ok: false, error: "unavailable" });
    expect(log.mock.calls.flat().join(" ")).not.toMatch(/@|203\.0\.113/);

    const { ConfigError } = await import("@/lib/env");
    h.getDb.mockImplementation(() => {
      throw new ConfigError("supabase");
    });
    expect((await POST(jsonPost("/api/contact", body()))).status).toBe(503);
  });
});

describe("POST /api/newsletter", async () => {
  const { POST } = await import("./newsletter/route");

  it("queues a confirmation with a fresh token and answers identically either way", async () => {
    const res = await POST(jsonPost("/api/newsletter", { email: "News@Example.com" }));
    expect(res.status).toBe(202);
    expect(await res.json()).toEqual({ ok: true });
    const call = h.rpc.mock.calls.find(([fn]) => fn === "request_newsletter_confirmation")!;
    expect(call[1]).toMatchObject({ p_email: "news@example.com", p_ip_hash: expect.stringMatching(/^[0-9a-f]{64}$/) });
    expect(call[1].p_token).toMatch(/^[\w-]{43}$/);

    limited = ["newsletter-to:"];
    const again = await POST(jsonPost("/api/newsletter", { email: "news@example.com" }));
    expect([again.status, await again.json()]).toEqual([202, { ok: true }]);
  });
});

describe("/api/newsletter/confirm", async () => {
  const { GET, POST } = await import("./newsletter/confirm/route");
  const token = "A".repeat(43);

  it("GET forwards old links to the confirmation page without confirming", async () => {
    const res = GET(new NextRequest(`${SITE}/api/newsletter/confirm?token=${token}`));
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe(`${SITE}/newsletter/confirm?token=${token}`);
    expect(h.rpc).not.toHaveBeenCalled();
  });

  it("POST from the page confirms and redirects with the state", async () => {
    const res = await POST(formPost("/api/newsletter/confirm", { token }));
    expect(res.headers.get("location")).toBe(`${SITE}/newsletter?state=confirmed`);
    expect(h.rpc).toHaveBeenCalledWith("confirm_newsletter", { p_token: token });

    h.rpc.mockImplementation(async (fn: string) => ({ data: fn === "rl_hit", error: null }));
    expect((await POST(formPost("/api/newsletter/confirm", { token }))).headers.get("location")).toBe(`${SITE}/newsletter?state=invalid`);
  });

  it("rejects cross-site posts and malformed tokens before the database", async () => {
    expect((await POST(formPost("/api/newsletter/confirm", { token }, { origin: "https://evil.test" }))).headers.get("location")).toContain("state=invalid");
    expect((await POST(formPost("/api/newsletter/confirm", { token: "x" }))).headers.get("location")).toContain("state=invalid");
    expect(h.rpc).not.toHaveBeenCalled();
  });
});

describe("/api/newsletter/unsubscribe", async () => {
  const { GET, POST } = await import("./newsletter/unsubscribe/route");
  const { unsubscribeSig } = await import("@/lib/security/unsubscribe");

  it("handles RFC 8058 one-click and the page button; unsigned ids never reach the database", async () => {
    vi.stubEnv("AUTOMATION_HMAC_SECRET", "a".repeat(32));
    const id = randomUUID();
    const sig = unsubscribeSig(id);

    const oneClick = await POST(
      new NextRequest(`${SITE}/api/newsletter/unsubscribe?id=${id}&sig=${sig}`, {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: "List-Unsubscribe=One-Click",
      }),
    );
    expect(oneClick.status).toBe(200);
    expect(h.rpc).toHaveBeenCalledWith("unsubscribe_newsletter", { p_id: id });

    const button = await POST(formPost("/api/newsletter/unsubscribe", { id, sig }));
    expect(button.headers.get("location")).toBe(`${SITE}/newsletter?state=unsubscribed`);

    h.rpc.mockClear();
    const forged = await POST(formPost("/api/newsletter/unsubscribe", { id, sig: "forged" }));
    expect(forged.headers.get("location")).toBe(`${SITE}/newsletter?state=invalid`);
    expect(h.rpc).not.toHaveBeenCalled();

    const page = GET(new NextRequest(`${SITE}/api/newsletter/unsubscribe?id=${id}&sig=${sig}`));
    expect(page.headers.get("location")).toBe(`${SITE}/newsletter/unsubscribe?id=${id}&sig=${sig}`);
  });
});

describe("POST /api/data-request", async () => {
  const { POST } = await import("./data-request/route");

  it("records the request (idempotently) and answers 202", async () => {
    const key = randomUUID();
    const res = await POST(jsonPost("/api/data-request", { email: "x@example.com", kind: "access", idempotencyKey: key }));
    expect([res.status, await res.json()]).toEqual([202, { ok: true }]);
    expect(h.inserts[0]).toMatchObject({ table: "data_requests", row: { email: "x@example.com", kind: "access", idempotency_key: key } });
    h.insertResult.mockReturnValue({ data: null, error: { code: "23505" } });
    expect((await POST(jsonPost("/api/data-request", { email: "x@example.com", kind: "access", idempotencyKey: key }))).status).toBe(202);
  });
});

describe("POST /api/revalidate", async () => {
  const { POST } = await import("./revalidate/route");
  const sanitySecret = "sanity-webhook-secret";
  const n8nSecret = "n".repeat(32);
  const signed = (body: string, header: string, value: string) =>
    new NextRequest(`${SITE}/api/revalidate`, { method: "POST", headers: { "content-type": "application/json", [header]: value }, body });
  const sanity = (body: string, t = Date.now()) =>
    signed(body, "sanity-webhook-signature", `t=${t},v1=${createHmac("sha256", sanitySecret).update(`${t}.${body}`).digest("base64url")}`);
  const n8n = (body: string, t = Date.now()) =>
    signed(body, "x-orbact-signature", `t=${t},v1=${createHmac("sha256", n8nSecret).update(`${t}.${body}`).digest("hex")}`);

  beforeEach(() => {
    vi.stubEnv("SANITY_REVALIDATE_SECRET", sanitySecret);
    vi.stubEnv("N8N_HMAC_SECRET", n8nSecret);
  });

  it("revalidates sanity, type and slug tags for a signed Sanity webhook, then logs without PII", async () => {
    const res = await POST(sanity(JSON.stringify({ _type: "service", slug: { current: "robotics" } })));
    const tags = ["sanity", "sanity:service", "sanity:service:robotics"];
    expect(await res.json()).toEqual({ ok: true, revalidated: tags });
    expect(h.revalidateTag.mock.calls).toEqual(tags.map((t) => [t, { expire: 0 }]));
    await Promise.all(h.afterQueue.map((fn) => fn()));
    expect(h.inserts).toEqual([{ table: "automation_logs", row: { workflow: "revalidate", level: "info", message: "sanity: 3 tags, kb 42 chunks" } }]);
  });

  it("accepts the n8n backstop's { types } body signed with x-orbact-signature", async () => {
    const res = await POST(n8n(JSON.stringify({ types: ["work", "faq"] })));
    expect(await res.json()).toEqual({ ok: true, revalidated: ["sanity", "sanity:work", "sanity:faq"] });
  });

  it("ignores a missing slug and rejects bad signatures, stale timestamps, oversize bodies and missing secrets", async () => {
    expect((await (await POST(sanity(JSON.stringify({ _type: "faq", slug: null })))).json()).revalidated).toEqual(["sanity", "sanity:faq"]);
    const body = JSON.stringify({ _type: "faq" });
    expect((await POST(signed(body, "sanity-webhook-signature", "t=1,v1=abc"))).status).toBe(401);
    expect((await POST(n8n(body, Date.now() - 10 * 60_000))).status).toBe(401);
    expect((await POST(sanity(JSON.stringify({ _type: "faq", pad: "x".repeat(17_000) })))).status).toBe(413);
    expect((await POST(sanity(JSON.stringify({ nothing: true })))).status).toBe(400);
    vi.stubEnv("SANITY_REVALIDATE_SECRET", "");
    vi.stubEnv("N8N_HMAC_SECRET", "");
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await POST(sanity(body))).status).toBe(503);
    expect(h.revalidateTag).toHaveBeenCalledTimes(2);
  });
});
