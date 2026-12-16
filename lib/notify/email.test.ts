import { afterEach, describe, expect, it, vi } from "vitest";
import { emailNotifyEnabled, enquiryText, sendNotice } from "./email";

const keys = ["RESEND_API_KEY", "NOTIFY_EMAIL", "NOTIFY_FROM"] as const;

afterEach(() => {
  for (const k of keys) delete process.env[k];
  vi.unstubAllGlobals();
});

describe("email notice", () => {
  it("is off and sends nothing until all three settings exist", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    process.env.RESEND_API_KEY = "re_test";
    expect(emailNotifyEnabled()).toBe(false);
    expect(await sendNotice({ subject: "s", text: "t" })).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("posts to Resend and never throws on failure", async () => {
    process.env.RESEND_API_KEY = "re_test";
    process.env.NOTIFY_EMAIL = "owner@example.com";
    process.env.NOTIFY_FROM = "Orbact <hello@example.com>";
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await sendNotice({ subject: "Enquiry: Ada", text: "hi", replyTo: "ada@example.com" })).toBe(true);
    const body = JSON.parse(fetchMock.mock.calls[0]![1].body);
    expect(body).toMatchObject({ to: ["owner@example.com"], reply_to: "ada@example.com" });

    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("down")));
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await sendNotice({ subject: "s", text: "t" })).toBe(false);
    spy.mockRestore();
  });

  it("lists preferred times only for discovery calls", () => {
    const base = { id: "1", name: "Ada", email: "a@b.co", company: "", service: "robotics", budget: "undisclosed", message: "m", preferredTimes: "Tue" };
    expect(enquiryText({ ...base, discoveryCall: false })).not.toContain("Preferred times");
    expect(enquiryText({ ...base, discoveryCall: true })).toContain("Preferred times: Tue");
  });
});
