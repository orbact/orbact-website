import "server-only";
import { embedMany } from "ai";
import { getKnowledgeDocs } from "@/lib/content";
import type { KnowledgeDoc } from "@/lib/content/types";
import { getDb } from "@/lib/supabase/server";
import { embeddingModel, embeddingOptions } from "./model";

/** Every chunk is derived from getKnowledgeDocs(), so one source covers the whole index. */
const SOURCE = "site";

export type Chunk = { source_id: string; title: string; content: string };

/** Packs each document's lines into chunks of at most maxChars; markdown headings start a new, titled chunk. */
export function chunkDocs(docs: KnowledgeDoc[], maxChars = 1400): Chunk[] {
  const out: Chunk[] = [];
  for (const doc of docs) {
    let section = "";
    let buffer = "";
    let n = 0;
    const flush = () => {
      const content = buffer.trim();
      if (content.length > 20) {
        out.push({
          source_id: `${doc.sourceType}:${doc.sourceId}:${n++}`,
          title: section ? `${doc.title} › ${section}` : doc.title,
          content: doc.url ? `Page: ${doc.url}\n${content}` : content,
        });
      }
      buffer = "";
    };
    for (const raw of doc.text.split(/\r?\n/)) {
      const line = raw.trim();
      if (!line) continue;
      const heading = /^#{1,4}\s+(.*)$/.exec(line);
      if (heading) {
        flush();
        section = heading[1]!.replace(/\*\*/g, "");
        continue;
      }
      if (buffer && buffer.length + line.length + 1 > maxChars) flush();
      for (let i = 0; i < line.length; i += maxChars) {
        if (i > 0) flush();
        buffer += (buffer ? "\n" : "") + line.slice(i, i + maxChars);
      }
    }
    flush();
  }
  return out;
}

/** Rebuilds the assistant's knowledge from published content. Returns the number of chunks written. */
export async function reindexKnowledge(): Promise<number> {
  const chunks = chunkDocs(await getKnowledgeDocs());
  if (!chunks.length) return 0;
  const { embeddings } = await embedMany({
    model: embeddingModel(),
    values: chunks.map((c) => `${c.title}\n${c.content}`),
    providerOptions: embeddingOptions("RETRIEVAL_DOCUMENT"),
    maxParallelCalls: 2,
  });
  const now = new Date().toISOString();
  const rows = chunks.map((c, i) => ({ source: SOURCE, ...c, embedding: JSON.stringify(embeddings[i]), updated_at: now }));

  // Upsert first, then drop what no longer exists, so the index is never empty mid-rebuild.
  const db = getDb();
  const up = await db.from("kb_chunks").upsert(rows, { onConflict: "source,source_id" });
  if (up.error) throw new Error(`kb upsert: ${up.error.code}`);
  const ids = `(${rows.map((r) => `"${r.source_id.replace(/"/g, "")}"`).join(",")})`;
  const stale = await db.from("kb_chunks").delete().eq("source", SOURCE).not("source_id", "in", ids);
  if (stale.error) throw new Error(`kb prune: ${stale.error.code}`);
  // Rows from any other source (e.g. a V1 import) are not derived from current content.
  const foreign = await db.from("kb_chunks").delete().neq("source", SOURCE);
  if (foreign.error) throw new Error(`kb prune: ${foreign.error.code}`);
  return rows.length;
}
