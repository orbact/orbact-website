import "server-only";
import { siteOrigins } from "@/lib/env";

/**
 * CSRF defence for mutating routes. Browsers send Origin on every cross-site POST and Sec-Fetch-Site when
 * they can; a request passes only when Origin is one of the site's own origins or equals the Host the browser
 * addressed (a cross-site page can set neither). Requests without Origin (curl, servers) are rejected.
 */
export function isSameOrigin(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return false;

  const origin = request.headers.get("origin");
  if (!origin || origin === "null") return false;
  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    return false;
  }
  if (siteOrigins().has(url.origin)) return true;
  const host = request.headers.get("host")?.toLowerCase();
  return Boolean(host) && url.host === host;
}
