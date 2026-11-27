import { NextResponse, type NextRequest } from "next/server";
import { clientIp, saltedHash } from "@/lib/security/ip-hash";
import { rateLimit } from "@/lib/security/rate-limit";
import { errorCode, logError, readBody } from "@/lib/security/request";
import { verifyUnsubscribe } from "@/lib/security/unsubscribe";
import { getDb } from "@/lib/supabase/server";

export const runtime = "nodejs";

const redirect = (request: NextRequest, path: string) => NextResponse.redirect(new URL(path, request.nextUrl.origin), 303);

// A browser opening the List-Unsubscribe URL lands on the confirmation page; link scanners never unsubscribe anyone.
export function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  return redirect(request, `/newsletter/unsubscribe?${new URLSearchParams({ id: q.get("id") ?? "", sig: q.get("sig") ?? "" })}`);
}

/**
 * Two callers: the button on /newsletter/unsubscribe (form POST → redirect to /newsletter?state=…), and mail
 * providers doing RFC 8058 one-click (POST `List-Unsubscribe=One-Click` from their servers → bare status).
 * The HMAC-signed id is the authority, so there is no same-origin check; unsigned ids never reach the database.
 */
export async function POST(request: NextRequest) {
  const raw = await readBody(request, 4096);
  const contentType = request.headers.get("content-type") ?? "";
  const form = raw ? await new Response(raw, { headers: { "content-type": contentType } }).formData().catch(() => null) : null;
  const oneClick = form?.get("List-Unsubscribe") === "One-Click";
  const id = form?.get("id") ?? request.nextUrl.searchParams.get("id");
  const sig = form?.get("sig") ?? request.nextUrl.searchParams.get("sig");

  const done = (state: "unsubscribed" | "invalid", status = 200) =>
    oneClick ? new NextResponse(null, { status: state === "unsubscribed" ? 200 : status }) : redirect(request, `/newsletter?state=${state}`);

  if (raw === null) return done("invalid", 413);
  if (!verifyUnsubscribe(id, sig)) return done("invalid", 400);
  try {
    if (!(await rateLimit(`newsletter-unsub:${saltedHash(clientIp(request.headers))}`, 30, 3600))) return done("invalid", 429);
    const { error } = await getDb().rpc("unsubscribe_newsletter", { p_id: id });
    if (error) {
      logError("newsletter-unsubscribe", error.code);
      return done("invalid", 503);
    }
  } catch (e) {
    logError("newsletter-unsubscribe", errorCode(e));
    return done("invalid", 503);
  }
  // An unknown id with a valid signature still reads as success: nothing to stop sending, and no list probing.
  return done("unsubscribed");
}
