import { describe, expect, it } from "vitest";
import { chatAvailableFor } from "./regions";

describe("chatAvailableFor", () => {
  const free = { GOOGLE_GENERATIVE_AI_API_KEY: "k", CHAT_FREE_TIER: "true" as const };
  it("is off in blocked regions on the free tier", () => expect(chatAvailableFor("DE", free)).toBe(false));
  it("is on elsewhere and with unknown country", () => {
    expect(chatAvailableFor("PK", free)).toBe(true);
    expect(chatAvailableFor(null, free)).toBe(true);
  });
  it("is on everywhere with a paid key", () => expect(chatAvailableFor("DE", { ...free, CHAT_FREE_TIER: "false" })).toBe(true));
});
