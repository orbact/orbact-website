import { APICallError } from "ai";
import { describe, expect, it, vi } from "vitest";
import { chunkDocs } from "./kb";
import { fallbackMiddleware } from "./model";

vi.mock("@/lib/content", () => ({ getKnowledgeDocs: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ getDb: vi.fn() }));

describe("chunkDocs", () => {
  it("titles chunks by heading, prefixes the page and caps size", () => {
    const long = "x".repeat(50);
    const chunks = chunkDocs(
      [
        { sourceType: "company", sourceId: "profile", title: "Profile", text: "# Mission\nMake automation reliable.\n## Robotics\nSimulation comes first." },
        { sourceType: "service", sourceId: "robotics", title: "Robotics", url: "/services#robotics", text: Array(5).fill(long).join("\n") },
        { sourceType: "faq", sourceId: "tiny", title: "Tiny", text: "too short" },
      ],
      120,
    );
    expect(chunks.slice(0, 2)).toEqual([
      { source_id: "company:profile:0", title: "Profile › Mission", content: "Make automation reliable." },
      { source_id: "company:profile:1", title: "Profile › Robotics", content: "Simulation comes first." },
    ]);
    const robotics = chunks.filter((c) => c.source_id.startsWith("service:"));
    expect(robotics.length).toBe(3); // 5 × 50-char lines packed into ≤120-char chunks
    expect(robotics.every((c) => c.content.startsWith("Page: /services#robotics\n"))).toBe(true);
    expect(new Set(chunks.map((c) => c.source_id)).size).toBe(chunks.length);
    expect(chunks.some((c) => c.title === "Tiny")).toBe(false);
  });
});

describe("fallbackMiddleware", () => {
  const overloaded = (statusCode: number) => new APICallError({ message: "busy", url: "https://x", requestBodyValues: {}, statusCode });
  const run = (doStream: () => Promise<unknown>, fallback: { doStream: ReturnType<typeof vi.fn> }) =>
    fallbackMiddleware(fallback as never).wrapStream!({ doStream, doGenerate: vi.fn(), params: { prompt: [] }, model: {} } as never);

  it("retries 429/503 on the fallback model with the same params", async () => {
    for (const code of [429, 503]) {
      const fallback = { doStream: vi.fn().mockResolvedValue("fallback-stream") };
      expect(await run(() => Promise.reject(overloaded(code)), fallback)).toBe("fallback-stream");
      expect(fallback.doStream).toHaveBeenCalledWith({ prompt: [] });
    }
  });

  it("passes other errors and successes through untouched", async () => {
    const fallback = { doStream: vi.fn() };
    await expect(run(() => Promise.reject(overloaded(400)), fallback)).rejects.toThrow("busy");
    expect(await run(() => Promise.resolve("primary-stream"), fallback)).toBe("primary-stream");
    expect(fallback.doStream).not.toHaveBeenCalled();
  });
});
