import type { NextRequest } from "next/server";
import { embed, stepCountIs, streamText, tool, type ModelMessage } from "ai";
import { z } from "zod";
import { chatModel, embeddingModel, embeddingOptions } from "@/lib/ai/model";
import { referenceBlock, systemPrompt } from "@/lib/ai/prompt";
import { getSiteSettings } from "@/lib/content";
import { serverEnv } from "@/lib/env";
import { ui } from "@/lib/i18n";
import { rateLimit } from "@/lib/security/rate-limit";
import { errorCode, guardMutation, json, logError } from "@/lib/security/request";
import { getDb } from "@/lib/supabase/server";
import { CHAT_MAX_TURNS, chatSchema } from "@/lib/validation/chat";

export const runtime = "nodejs";
export const maxDuration = 30;

// EU + EEA (IS, LI, NO), UK and Switzerland: Gemini's terms allow only paid keys for users there.
const FREE_TIER_BLOCKED = new Set("AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH".split(" "));

type Reason = "offline" | "region" | "daily_limit" | "session_limit" | "error";
/** The client maps the reason to a message (lib/i18n) and always offers the contact form. */
const unavailable = (reason: Reason) => json({ ok: false, error: "unavailable", reason }, 503);

const email = z.string().trim().toLowerCase().max(254).pipe(z.email());
const leadInput = z.object({
  name: z.string().trim().min(1).max(120),
  email,
  company: z.string().trim().max(160).optional(),
  summary: z.string().trim().min(5).max(1000),
});

export async function POST(request: NextRequest) {
  const env = serverEnv();
  if (!env.GOOGLE_GENERATIVE_AI_API_KEY) return unavailable("offline");
  // On a paid key the spend cap only works with prices set: fail closed in production rather than run uncapped.
  const free = env.CHAT_FREE_TIER === "true";
  if (env.VERCEL_ENV === "production" && !free && (!env.CHAT_PRICE_INPUT_PER_MTOK || !env.CHAT_PRICE_OUTPUT_PER_MTOK)) {
    return unavailable("offline");
  }
  if (free && FREE_TIER_BLOCKED.has(request.headers.get("x-vercel-ip-country") ?? "")) return unavailable("region");

  // Turnstile once per session: a new session id needs a token, later turns are bound to the server-side row.
  const g = await guardMutation(request, {
    route: "chat",
    schema: chatSchema,
    limit: { max: 20, windowSeconds: 600 },
    maxBytes: 8_000,
    turnstile: async (d) => !(await getDb().from("chat_sessions").select("id").eq("id", d.sessionId).maybeSingle()).data,
  });
  if ("response" in g) return g.response;
  const { sessionId, message } = g.data;

  let db: ReturnType<typeof getDb>;
  let history: ModelMessage[];
  let chunks: { title: string; content: string }[] = [];
  try {
    db = getDb();
    // Per-visitor daily cap, so one client cannot exhaust the shared budget (OWASP LLM10).
    if (!(await rateLimit(`chat-day:${g.ipHash}`, 60, 86_400))) return unavailable("daily_limit");

    const midnight = new Date(new Date().setUTCHours(0, 0, 0, 0)).toISOString();
    const [session, today, spend] = await Promise.all([
      db.from("chat_sessions").select("message_count").eq("id", sessionId).maybeSingle(),
      db.from("chat_messages").select("id", { count: "exact", head: true }).eq("role", "user").gte("created_at", midnight),
      db.rpc("chat_spend_today"),
    ]);
    if (session.error || today.error || spend.error) throw new Error("limits_read_failed");
    const turns = session.data?.message_count ?? 0;
    if (turns >= CHAT_MAX_TURNS) return unavailable("session_limit");
    if ((today.count ?? 0) >= env.CHAT_DAILY_MESSAGE_CAP || Number(spend.data ?? 0) >= env.CHAT_DAILY_BUDGET_USD) {
      return unavailable("daily_limit");
    }

    const up = await db
      .from("chat_sessions")
      .upsert({ id: sessionId, ip_hash: g.ipHash, last_active_at: new Date().toISOString(), message_count: turns + 1 }, { onConflict: "id" });
    if (up.error) throw new Error("session_write_failed");

    // Hybrid retrieval (vector + full text). A failure degrades to answering without references.
    try {
      const { embedding } = await embed({ model: embeddingModel(), value: message, providerOptions: embeddingOptions("RETRIEVAL_QUERY") });
      const { data } = await db.rpc("match_kb_chunks", { p_embedding: JSON.stringify(embedding), p_query: message.slice(0, 300), p_count: 6 });
      chunks = data ?? [];
    } catch (e) {
      logError("chat", `retrieval_${errorCode(e)}`);
    }

    const past = await db
      .from("chat_messages")
      .select("role, content")
      .eq("session_id", sessionId)
      .in("role", ["user", "assistant"])
      .order("created_at", { ascending: false })
      .limit(CHAT_MAX_TURNS);
    history = (past.data ?? []).reverse().map((m) => ({ role: m.role as "user" | "assistant", content: m.content }));

    const ins = await db.from("chat_messages").insert({ session_id: sessionId, role: "user", content: message });
    if (ins.error) throw new Error("message_write_failed");
  } catch (e) {
    logError("chat", errorCode(e));
    return unavailable("error");
  }

  const saveLead = async (
    kind: "lead" | "discovery_call" | "handoff",
    v: { name?: string; email?: string; company?: string; summary: string; preferredTimes?: string },
  ) => {
    const { error } = await db.from("leads").insert({
      source: "chat",
      kind,
      session_id: sessionId,
      name: v.name ?? "",
      email: v.email ?? null,
      company: v.company ?? "",
      summary: v.summary,
      preferred_times: v.preferredTimes ?? "",
    });
    if (error) {
      logError("chat", `lead_${error.code}`);
      return { ok: false, message: "Saving failed. Point the visitor to the contact form instead." };
    }
    return { ok: true };
  };

  const settings = await getSiteSettings();
  const result = streamText({
    model: chatModel(),
    system: systemPrompt(new Date().toISOString().slice(0, 10), settings.contactEmail),
    messages: [...history, { role: "user", content: `${referenceBlock(chunks)}\n\nVisitor message:\n${message}` }],
    temperature: 0.3,
    maxOutputTokens: 700,
    maxRetries: 1,
    stopWhen: stepCountIs(3),
    abortSignal: request.signal,
    tools: {
      capture_lead: tool({
        description: "Save the visitor's details so Orbact can follow up. Only after they confirm name, email and summary.",
        inputSchema: leadInput,
        execute: (v) => saveLead("lead", v),
      }),
      request_discovery_call: tool({
        description: "Request a discovery call. Only after the visitor confirms name, email, summary and preferred times.",
        inputSchema: leadInput.extend({ preferredTimes: z.string().trim().min(2).max(300) }),
        execute: (v) => saveLead("discovery_call", v),
      }),
      human_handoff: tool({
        description: "Escalate to a person for sensitive topics or when the visitor asks for a human.",
        inputSchema: z.object({ reason: z.string().trim().min(3).max(500), email: email.optional() }),
        execute: async (v) => {
          await db.from("chat_sessions").update({ handoff_requested: true }).eq("id", sessionId);
          return saveLead("handoff", { email: v.email, summary: v.reason });
        },
      }),
    },
    onFinish: async ({ steps, totalUsage }) => {
      const input = totalUsage.inputTokens ?? 0;
      const output = totalUsage.outputTokens ?? 0;
      // Every step's text, not only the last: a reply can be text → tool call → text, and it becomes history.
      const text = steps.map((s) => s.text).filter(Boolean).join("\n\n");
      const { error } = await db.from("chat_messages").insert({
        session_id: sessionId,
        role: "assistant",
        content: (text || "(tool call)").slice(0, 8000),
        input_tokens: input,
        output_tokens: output,
        cost_usd: (input * env.CHAT_PRICE_INPUT_PER_MTOK + output * env.CHAT_PRICE_OUTPUT_PER_MTOK) / 1_000_000,
      });
      if (error) logError("chat", `assistant_${error.code}`);
    },
    onError: ({ error }) => logError("chat", `model_${errorCode(error)}`),
  });
  // Plain text stream, but never empty: a turn with no text (only a tool call, or a filtered answer) gets a fallback.
  const encoder = new TextEncoder();
  let open = true;
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (s: string) => open && controller.enqueue(encoder.encode(s));
      let wrote = false;
      try {
        for await (const delta of result.textStream) {
          if (!delta) continue;
          wrote = true;
          send(delta);
        }
        if (!wrote) {
          const steps = await result.steps;
          const passedOn = steps.some((s) => s.toolResults.some((r) => (r.output as { ok?: boolean } | undefined)?.ok));
          send(passedOn ? ui.chat.replyPassedOn : ui.chat.replyEmpty);
        }
      } catch (e) {
        if ((e as Error)?.name !== "AbortError") logError("chat", `stream_${errorCode(e)}`);
        if (!wrote) send(ui.chat.replyEmpty);
      }
      if (open) controller.close();
    },
    cancel() {
      open = false;
    },
  });
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
}
