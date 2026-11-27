import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { contactSchema } from "./contact";
import { dataRequestSchema } from "./data-request";
import { confirmTokenSchema, newsletterSchema } from "./newsletter";

const contact = {
  name: "  Ada Lovelace ",
  email: " Ada@Example.COM ",
  message: "We want to automate our client intake process.",
  idempotencyKey: randomUUID(),
};

describe("contactSchema", () => {
  it("normalises input and fills defaults that match the database", () => {
    expect(contactSchema.parse(contact)).toEqual({
      name: "Ada Lovelace",
      email: "ada@example.com",
      company: "",
      service: "not-sure",
      budget: "undisclosed",
      message: contact.message,
      discoveryCall: false,
      preferredTimes: "",
      idempotencyKey: contact.idempotencyKey,
    });
  });

  it("accepts a discovery call with preferred times", () => {
    const d = contactSchema.parse({ ...contact, service: "agentic-ai", discoveryCall: true, preferredTimes: "Tue am, Europe/Berlin" });
    expect(d).toMatchObject({ discoveryCall: true, preferredTimes: "Tue am, Europe/Berlin", service: "agentic-ai" });
  });

  it.each([
    ["short name", { name: "A" }],
    ["bad email", { email: "ada@" }],
    ["short message", { message: "Hi there" }],
    ["long message", { message: "x".repeat(4001) }],
    ["unknown service", { service: "blockchain" }],
    ["unknown budget", { budget: "1m" }],
    ["long preferred times", { preferredTimes: "x".repeat(301) }],
    ["missing idempotency key", { idempotencyKey: undefined }],
    ["bad idempotency key", { idempotencyKey: "123" }],
    ["filled honeypot", { company_website: "https://spam.test" }],
  ])("rejects %s", (_, patch) => {
    expect(contactSchema.safeParse({ ...contact, ...patch }).success).toBe(false);
  });

  it("strips unknown fields", () => {
    expect(contactSchema.parse({ ...contact, ip_hash: "x", status: "done" })).not.toHaveProperty("ip_hash");
  });
});

describe("newsletterSchema / confirm token", () => {
  it("lowercases the address and rejects junk", () => {
    expect(newsletterSchema.parse({ email: "News@Example.com" })).toEqual({ email: "news@example.com" });
    expect(newsletterSchema.safeParse({ email: "not an email" }).success).toBe(false);
  });

  it("accepts only base64url tokens of sane length", () => {
    expect(confirmTokenSchema.safeParse("A".repeat(43)).success).toBe(true);
    expect(confirmTokenSchema.safeParse("short").success).toBe(false);
    expect(confirmTokenSchema.safeParse("a".repeat(30) + "'; drop").success).toBe(false);
  });
});

describe("dataRequestSchema", () => {
  it("needs a kind and an idempotency key", () => {
    const key = randomUUID();
    expect(dataRequestSchema.parse({ email: "x@example.com", kind: "deletion", idempotencyKey: key })).toEqual({
      email: "x@example.com",
      kind: "deletion",
      idempotencyKey: key,
    });
    expect(dataRequestSchema.safeParse({ email: "x@example.com", kind: "export", idempotencyKey: key }).success).toBe(false);
  });
});
