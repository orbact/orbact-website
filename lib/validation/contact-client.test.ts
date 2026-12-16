import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { contactSchema } from "./contact";
import { contactClientSchema } from "./contact-client";

const ok = { name: "Ada Lovelace", email: " Ada@Example.com ", message: "We want a vision check on our packing line.", idempotencyKey: randomUUID() };

const cases: Record<string, unknown>[] = [
  ok,
  { ...ok, name: "A" },
  { ...ok, name: "x".repeat(121) },
  { ...ok, email: "not-an-email" },
  { ...ok, email: `${"a".repeat(250)}@b.co` },
  { ...ok, message: "too short" },
  { ...ok, service: "robotics", budget: "5k-15k", discoveryCall: true, preferredTimes: "Tue · Europe/Berlin" },
  { ...ok, service: "nope" },
  { ...ok, company_website: "bot" },
  { ...ok, idempotencyKey: "123" },
  {},
];

const summary = (r: { success: boolean; data?: unknown; error?: { issues: { path: PropertyKey[]; message: string }[] } }) =>
  r.success ? { data: r.data } : { issues: r.error!.issues.map((i) => [String(i.path[0]), i.message]) };

describe("contactClientSchema matches contactSchema", () => {
  for (const [i, input] of cases.entries()) {
    it(`case ${i}`, () => {
      expect(summary(contactClientSchema.safeParse(input))).toEqual(summary(contactSchema.safeParse(input)));
    });
  }
});
