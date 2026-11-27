import "server-only";
import { createHash } from "node:crypto";
import { requireIpHashSalt } from "@/lib/env";

const firstHop = (value: string | null) => value?.split(",")[0]?.trim() || undefined;

/**
 * Client IP as set by the edge. Vercel overwrites these headers from the connection; on another host the
 * proxy must do the same, or rate-limit keys become spoofable.
 */
export function clientIp(headers: Headers): string {
  return (
    firstHop(headers.get("x-vercel-forwarded-for")) ??
    firstHop(headers.get("x-forwarded-for")) ??
    firstHop(headers.get("x-real-ip")) ??
    "unknown"
  );
}

/** sha256(IP_HASH_SALT + value), hex. Used for IPs and for per-recipient email caps; raw values are never stored. */
export function saltedHash(value: string): string {
  return createHash("sha256").update(requireIpHashSalt() + value).digest("hex");
}
