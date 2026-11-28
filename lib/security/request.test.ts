import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { guardMutation } from "./request";

const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ getDb: () => ({ rpc }) }));

const schema = z.object({ email: z.email(), company_website: z.string().max(0).optional(), turnstileToken: z.string().optional() });
const opts = { route: "test", schema, limit: { max: 5, windowSeconds: 600 } };

function post(body: unknown, headers: Record<string, string> = {}) {
  return new Request("https://orbact.vercel.app/api/test", {
    method: "POST",
    headers: { origin: "https://orbact.vercel.app", host: "orbact.vercel.app", "content-type": "application/json", "x-forwarded-for": "203.0.113.9", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}
const status = async (r: Awaited<ReturnType<typeof guardMutation>>) =>
  "response" in r ? { status: r.response.status, body: await r.response.json() } : { status: 0, body: r.data };

beforeEach(() => {
  vi.stubEnv("IP_HASH_SALT", "pepper-pepper-pepper");
  vi.stubEnv("TURNSTILE_SECRET_KEY", "");
  rpc.mockReset().mockResolvedValue({ data: true, error: null });
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("guardMutation", () => {
  it("passes a valid same-origin JSON request and rate-limits by hashed IP", async () => {
    const r = await guardMutation(post({ email: "ada@example.com" }), opts);
    expect("data" in r && r.data).toEqual({ email: "ada@example.com" });
    expect("ipHash" in r && r.ipHash).toMatch(/^[0-9a-f]{64}$/);
    const args = rpc.mock.calls[0]!;
    expect(args[0]).toBe("rl_hit");
    expect(args[1].p_key).toMatch(/^test:[0-9a-f]{64}$/);
    expect(args[1].p_key).not.toContain("203.0.113.9");
  });

  it("rejects other methods, foreign origins and non-JSON bodies before touching the database", async () => {
    const get = new Request("https://orbact.vercel.app/api/test", { method: "GET", headers: { origin: "https://orbact.vercel.app" } });
    expect(await status(await guardMutation(get, opts))).toEqual({ status: 405, body: { ok: false, error: "invalid" } });
    expect(await status(await guardMutation(post({ email: "a@b.co" }, { origin: "https://evil.test" }), opts))).toEqual({
      status: 403,
      body: { ok: false, error: "forbidden" },
    });
    expect((await status(await guardMutation(post("email=a", { "content-type": "application/x-www-form-urlencoded" }), opts))).status).toBe(415);
    expect(rpc).not.toHaveBeenCalled();
  });

  it("caps the body at 16KB, even without a Content-Length", async () => {
    const big = JSON.stringify({ email: "a@b.co", pad: "x".repeat(17_000) });
    expect((await status(await guardMutation(post(big), opts))).status).toBe(413);
    const stream = new ReadableStream({
      start(c) {
        c.enqueue(new TextEncoder().encode(big));
        c.close();
      },
    });
    const chunked = new Request("https://orbact.vercel.app/api/test", {
      method: "POST",
      headers: { origin: "https://orbact.vercel.app", host: "orbact.vercel.app", "content-type": "application/json" },
      body: stream,
      duplex: "half",
    } as RequestInit);
    expect((await status(await guardMutation(chunked, opts))).status).toBe(413);
    expect(rpc).not.toHaveBeenCalled();
  });

  it("returns 429 when the limiter says no, and 503 (never fail-open) when it cannot answer", async () => {
    rpc.mockResolvedValueOnce({ data: false, error: null });
    const limited = await guardMutation(post({ email: "a@b.co" }), opts);
    expect("response" in limited && limited.response.headers.get("retry-after")).toBe("600");
    expect((await status(limited)).body).toEqual({ ok: false, error: "rate_limited" });

    rpc.mockResolvedValueOnce({ data: null, error: { code: "PGRST000", message: "down" } });
    expect(await status(await guardMutation(post({ email: "a@b.co" }), opts))).toEqual({ status: 503, body: { ok: false, error: "unavailable" } });

    vi.stubEnv("IP_HASH_SALT", "");
    expect((await status(await guardMutation(post({ email: "a@b.co" }), opts))).status).toBe(503);
  });

  it("answers a filled honeypot with a silent success", async () => {
    expect(await status(await guardMutation(post({ email: "bot@spam.test", company_website: "https://spam.test" }), opts))).toEqual({
      status: 200,
      body: { ok: true },
    });
  });

  it("rejects bad JSON and invalid fields generically (field names only, no input echoed)", async () => {
    expect(await status(await guardMutation(post("{nope"), opts))).toEqual({ status: 400, body: { ok: false, error: "invalid" } });
    expect(await status(await guardMutation(post({ email: "<script>@x" }), opts))).toEqual({
      status: 400,
      body: { ok: false, error: "invalid", fields: ["email"] },
    });
  });

  it("verifies Turnstile when configured, sending the token and client IP", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "1x0000000000000000000000000000000AA");
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ success: false })));
    vi.stubGlobal("fetch", fetchMock);
    expect((await status(await guardMutation(post({ email: "a@b.co" }), opts))).status).toBe(403); // no token

    fetchMock.mockResolvedValue(new Response(JSON.stringify({ success: true })));
    const token = randomUUID();
    const ok = await guardMutation(post({ email: "a@b.co", turnstileToken: token }), opts);
    expect("data" in ok).toBe(true);
    const sent = fetchMock.mock.calls.at(-1)![1].body as URLSearchParams;
    expect(sent.get("response")).toBe(token);
    expect(sent.get("remoteip")).toBe("203.0.113.9");

    fetchMock.mockRejectedValue(new Error("network"));
    expect((await status(await guardMutation(post({ email: "a@b.co", turnstileToken: token }), opts))).status).toBe(403);
  });

  it("asks a turnstile function after parsing, e.g. only for a new chat session", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "1x0000000000000000000000000000000AA");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ success: false }))));
    const needs = vi.fn();

    needs.mockResolvedValue(false); // known session: no token needed
    expect("data" in (await guardMutation(post({ email: "a@b.co" }), { ...opts, turnstile: needs }))).toBe(true);
    expect(needs).toHaveBeenCalledWith({ email: "a@b.co" });

    needs.mockResolvedValue(true); // new session: the missing token fails
    expect((await status(await guardMutation(post({ email: "a@b.co" }), { ...opts, turnstile: needs }))).status).toBe(403);

    needs.mockRejectedValue(new Error("db down")); // can't tell: fail closed
    expect((await status(await guardMutation(post({ email: "a@b.co" }), { ...opts, turnstile: needs }))).status).toBe(503);
  });
});
