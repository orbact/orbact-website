import { NextResponse, type NextRequest } from "next/server";
import { clientIp, saltedHash } from "@/lib/security/ip-hash";
import { isSameOrigin } from "@/lib/security/origin";
import { rateLimit } from "@/lib/security/rate-limit";
import { errorCode, logError, readBody } from "@/lib/security/request";
import { getDb } from "@/lib/supabase/server";
import { confirmTokenSchema } from "@/lib/validation/newsletter";

export const runtime = "nodejs";

const redirect = (request: NextRequest, path: string) => NextResponse.redirect(new URL(path, request.nextUrl.origin), 303);
const back = (request: NextRequest, state: "confirmed" | "invalid") => redirect(request, `/newsletter?state=${state}`);

// Email links point at the /newsletter/confirm page; old-style API links land there too instead of confirming.
// Link scanners (e.g. Safe Links) fetch GET links, which would otherwise confirm subscriptions nobody asked for.
export function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token") ?? "";
  return redirect(request, `/newsletter/confirm?token=${encodeURIComponent(token)}`);
}

/** The button on /newsletter/confirm: a same-origin form POST carrying `token`. Redirects to /newsletter?state=… */
export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return back(request, "invalid");
  const raw = await readBody(request, 2048);
  const token = confirmTokenSchema.safeParse(new URLSearchParams(raw ?? "").get("token"));
  if (!token.success) return back(request, "invalid");

  try {
    if (!(await rateLimit(`newsletter-confirm:${saltedHash(clientIp(request.headers))}`, 20, 3600))) return back(request, "invalid");
    const { data, error } = await getDb().rpc("confirm_newsletter", { p_token: token.data });
    if (error) logError("newsletter-confirm", error.code);
    return back(request, data === true ? "confirmed" : "invalid");
  } catch (e) {
    logError("newsletter-confirm", errorCode(e));
    return back(request, "invalid");
  }
}
