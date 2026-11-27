import { validatePreviewUrl } from "@sanity/preview-url-secret";
import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { getDraftClient } from "@/lib/sanity/client";

// Sanity Presentation opens this URL with a short-lived secret it stored in the dataset.
// validatePreviewUrl checks that secret with the server-only read token before draft mode is enabled.
export async function GET(request: NextRequest) {
  const client = getDraftClient();
  if (!client) return new Response("Preview is not configured.", { status: 404 });

  const { isValid, redirectTo = "/" } = await validatePreviewUrl(client, request.url);
  if (!isValid) return new Response("Invalid preview secret.", { status: 401 });

  (await draftMode()).enable();

  // Resolve against our own origin and keep only same-origin paths: blocks //evil and /\evil open redirects.
  const target = new URL(redirectTo, request.nextUrl.origin);
  redirect(target.origin === request.nextUrl.origin ? `${target.pathname}${target.search}${target.hash}` : "/");
}
