import { revalidateTag } from "next/cache";
import { after, type NextRequest } from "next/server";
import { z } from "zod";
import { reindexKnowledge } from "@/lib/ai/kb";
import { automationSecret, ConfigError, serverEnv } from "@/lib/env";
import { sanityTags } from "@/lib/sanity/tags";
import { AUTOMATION_SIGNATURE_HEADER, verifyAutomationSignature } from "@/lib/security/hmac";
import { errorCode, fail, json, logError, MAX_BODY_BYTES, readBody } from "@/lib/security/request";
import { SANITY_SIGNATURE_HEADER, verifySanityWebhook } from "@/lib/security/sanity-webhook";
import { getDb } from "@/lib/supabase/server";

export const runtime = "nodejs";

const typeName = z.string().regex(/^[A-Za-z][\w.-]{0,63}$/);
const slug = z.string().regex(/^[\w-]{1,96}$/);
// Sanity webhook projection `{ _type, "slug": slug.current }`, or the n8n backstop's `{ types: [...] }`.
// A missing or odd slug only narrows nothing: the type-level tags still revalidate.
const bodySchema = z.object({
  _type: typeName.optional(),
  slug: z.union([slug, z.object({ current: slug })]).optional().catch(undefined),
  types: z.array(typeName).max(50).optional(),
});

/** Sanity publish/unpublish webhook, or the n8n backstop sweep. Signature-verified; no origin check (server-to-server). */
export async function POST(request: NextRequest) {
  const raw = await readBody(request, MAX_BODY_BYTES);
  if (raw === null) return fail(413, "invalid");

  const sanitySecret = serverEnv().SANITY_REVALIDATE_SECRET;
  const n8nSecret = automationSecret();
  if (!sanitySecret && !n8nSecret) {
    logError("revalidate", "config_secrets");
    return fail(503, "unavailable");
  }
  const source = verifySanityWebhook(request.headers.get(SANITY_SIGNATURE_HEADER), raw, sanitySecret)
    ? "sanity"
    : verifyAutomationSignature(request.headers.get(AUTOMATION_SIGNATURE_HEADER), raw, n8nSecret)
      ? "n8n"
      : null;
  if (!source) return fail(401, "forbidden");

  let parsed: ReturnType<typeof bodySchema.safeParse>;
  try {
    parsed = bodySchema.safeParse(JSON.parse(raw));
  } catch {
    return fail(400, "invalid");
  }
  if (!parsed.success) return fail(400, "invalid");
  const { _type, slug: docSlug, types = [] } = parsed.data;
  const slugValue = typeof docSlug === "string" ? docSlug : docSlug?.current;
  const tags = [...new Set([...(_type ? sanityTags(_type, slugValue) : []), ...types.flatMap((t) => sanityTags(t))])];
  if (!tags.length) return fail(400, "invalid");

  // Webhook callers need the change visible on the next request, not after a stale-while-revalidate cycle.
  for (const tag of tags) revalidateTag(tag, { expire: 0 });

  // Content changed, so the assistant's knowledge is rebuilt from it (after the response; ~1 embedding call per 100 chunks).
  after(async () => {
    let kb = "kb failed";
    try {
      kb = `kb ${await reindexKnowledge()} chunks`;
    } catch (e) {
      logError("revalidate", `kb_${errorCode(e)}`);
    }
    try {
      const { error } = await getDb()
        .from("automation_logs")
        .insert({ workflow: "revalidate", level: "info", message: `${source}: ${tags.length} tags, ${kb}` });
      if (error) logError("revalidate", error.code);
    } catch (e) {
      if (!(e instanceof ConfigError)) logError("revalidate", errorCode(e));
    }
  });

  return json({ ok: true, revalidated: tags });
}
