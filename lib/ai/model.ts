import "server-only";
import { google } from "@ai-sdk/google";
import { APICallError, wrapLanguageModel, type LanguageModelMiddleware } from "ai";
import { serverEnv } from "@/lib/env";

// Dimensions are fixed by the kb_chunks.embedding column (vector(768)); changing the model means a migration + reindex.
export const EMBEDDING_MODEL = "gemini-embedding-001";
export const EMBEDDING_DIMS = 768;
export const embeddingModel = () => google.embeddingModel(EMBEDDING_MODEL);
export const embeddingOptions = (taskType: "RETRIEVAL_QUERY" | "RETRIEVAL_DOCUMENT") => ({
  google: { outputDimensionality: EMBEDDING_DIMS, taskType },
});

type Model = ReturnType<typeof google>;

/** Overloaded or rate-limited: the free tier answers 503 "high demand" or 429 at busy times. */
export const isOverloaded = (e: unknown) => APICallError.isInstance(e) && (e.statusCode === 429 || e.statusCode === 503);

/** When the primary call fails as overloaded, the same request goes once to the fallback model. */
export function fallbackMiddleware(fallback: Pick<Model, "doStream">): LanguageModelMiddleware {
  return {
    specificationVersion: "v4",
    wrapStream: async ({ doStream, params }) => {
      try {
        return await doStream();
      } catch (e) {
        if (!isOverloaded(e)) throw e;
        return fallback.doStream(params);
      }
    },
  };
}

/** CHAT_MODEL, falling back to CHAT_FALLBACK_MODEL on 429/503 (CLAUDE.md › Environment variables). */
export function chatModel() {
  const env = serverEnv();
  return wrapLanguageModel({ model: google(env.CHAT_MODEL), middleware: fallbackMiddleware(google(env.CHAT_FALLBACK_MODEL)) });
}
