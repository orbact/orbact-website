import "server-only";
import { NextResponse } from "next/server";
import type { z } from "zod";
import { ConfigError } from "@/lib/env";
import { clientIp, saltedHash } from "./ip-hash";
import { isSameOrigin } from "./origin";
import { rateLimit } from "./rate-limit";
import { verifyTurnstile } from "./turnstile";

export type ApiError = "invalid" | "rate_limited" | "forbidden" | "unavailable";
export const MAX_BODY_BYTES = 16_384;

export function json(body: object, status = 200, headers: Record<string, string> = {}) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

/** Generic failure body: never echoes input or internals. */
export function fail(status: number, error: ApiError, extra: { fields?: string[]; headers?: Record<string, string> } = {}) {
  return json(extra.fields ? { ok: false, error, fields: extra.fields } : { ok: false, error }, status, extra.headers);
}

/** A loggable code for an error: config feature, error name or code. Never a message that could carry PII. */
export function errorCode(e: unknown): string {
  if (e instanceof ConfigError) return `config_${e.feature}`;
  if (e && typeof e === "object" && "code" in e && typeof e.code === "string") return e.code.slice(0, 32);
  return e instanceof Error ? e.name : "unknown";
}

export function logError(route: string, code: string) {
  console.error(`[${route}] ${code}`);
}

/** Reads the body up to maxBytes, measured as it streams (Content-Length can lie or be absent). Null when over. */
export async function readBody(request: Request, maxBytes: number): Promise<string | null> {
  if (Number(request.headers.get("content-length") ?? 0) > maxBytes) return null;
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return new TextDecoder().decode(Buffer.concat(chunks));
}

type GuardOptions<S extends z.ZodType> = {
  /** Route name: prefixes the rate-limit key and log lines. */
  route: string;
  schema: S;
  limit: { max: number; windowSeconds: number };
  maxBytes?: number;
  /**
   * Require a Turnstile token (default true). A function decides per request from the parsed data (e.g. only for a
   * new chat session), so it runs after Zod. A token sent anyway is always verified.
   */
  turnstile?: boolean | ((data: z.output<S>) => Promise<boolean>);
};

export type Guarded<T> = { data: T; ip: string; ipHash: string } | { response: NextResponse };

/**
 * The pipeline every mutating JSON route runs (CLAUDE.md › Security rules):
 * method → origin → content type → size cap → rate limit (hashed IP) → JSON → honeypot → Turnstile → Zod.
 * Resolves to parsed data, or a response to return as is. Fails closed: no database, no service.
 */
export async function guardMutation<S extends z.ZodType>(request: Request, opts: GuardOptions<S>): Promise<Guarded<z.output<S>>> {
  if (request.method !== "POST") return { response: fail(405, "invalid") };
  if (!isSameOrigin(request)) return { response: fail(403, "forbidden") };
  if (!/^application\/json\b/i.test(request.headers.get("content-type") ?? "")) return { response: fail(415, "invalid") };

  const raw = await readBody(request, opts.maxBytes ?? MAX_BODY_BYTES);
  if (raw === null) return { response: fail(413, "invalid") };

  const ip = clientIp(request.headers);
  let ipHash: string;
  try {
    ipHash = saltedHash(ip);
    if (!(await rateLimit(`${opts.route}:${ipHash}`, opts.limit.max, opts.limit.windowSeconds))) {
      return { response: fail(429, "rate_limited", { headers: { "Retry-After": String(opts.limit.windowSeconds) } }) };
    }
  } catch (e) {
    logError(opts.route, errorCode(e));
    return { response: fail(503, "unavailable") };
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return { response: fail(400, "invalid") };
  }
  const fields = body && typeof body === "object" ? (body as Record<string, unknown>) : {};

  // Honeypot filled: report success and store nothing, so bots learn nothing.
  if (fields.company_website) return { response: json({ ok: true }) };

  const token = typeof fields.turnstileToken === "string" ? fields.turnstileToken : "";
  const turnstile = opts.turnstile ?? true;
  if (typeof turnstile === "boolean" && (turnstile || token)) {
    if (!(await verifyTurnstile(token, ip)).success) return { response: fail(403, "forbidden") };
  }

  const parsed = opts.schema.safeParse(body);
  if (!parsed.success) {
    const names = [...new Set(parsed.error.issues.map((i) => String(i.path[0] ?? "form")))];
    return { response: fail(400, "invalid", { fields: names }) };
  }

  if (typeof turnstile === "function") {
    try {
      if ((token || (await turnstile(parsed.data))) && !(await verifyTurnstile(token, ip)).success) {
        return { response: fail(403, "forbidden") };
      }
    } catch (e) {
      logError(opts.route, errorCode(e));
      return { response: fail(503, "unavailable") };
    }
  }
  return { data: parsed.data, ip, ipHash };
}
