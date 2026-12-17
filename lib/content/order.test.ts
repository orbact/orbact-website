import { describe, expect, it } from "vitest";
import { works } from "./seed/works";
import { sortWorks } from "./order";
import { industryGroup, industryGroupsFor } from "@/components/sections/works/filters";

describe("sortWorks", () => {
  const w = (status: "build" | "concept" | "sample" | "client", hw = false) => ({
    status,
    deliverables: hw ? ["Hardware prototype"] : ["Web app"],
  });

  it("puts hardware builds first, then other builds, then concepts and samples", () => {
    const list = [w("concept"), w("build"), w("sample"), w("build", true), w("client")];
    expect(sortWorks(list).map((x) => [x.status, x.deliverables[0]])).toEqual([
      ["build", "Hardware prototype"],
      ["build", "Web app"],
      ["client", "Web app"],
      ["concept", "Web app"],
      ["sample", "Web app"],
    ]);
  });

  it("keeps the given order inside each group", () => {
    const a = { ...w("build"), id: "a" };
    const b = { ...w("build"), id: "b" };
    expect(sortWorks([a, b]).map((x) => x.id)).toEqual(["a", "b"]);
  });

  it("leads the seed list with the robots", () => {
    expect(sortWorks(works).slice(0, 3).every((x) => x.deliverables.includes("Hardware prototype"))).toBe(true);
  });
});

describe("industryGroup", () => {
  it("groups the seed's industries into five chips at most", () => {
    const groups = industryGroupsFor(works.map((x) => x.industry));
    expect(groups.length).toBeLessThanOrEqual(5);
    expect(groups[0]).toBe("robotics-hardware");
  });
  it("sorts known industries", () => {
    expect(industryGroup("Mobile robotics")).toBe("robotics-hardware");
    expect(industryGroup("Customer service")).toBe("sales-service");
    expect(industryGroup("Dental and skin clinics")).toBe("local-business");
    expect(industryGroup("Software development")).toBe("business-software");
    expect(industryGroup("Astronomy")).toBe("other");
  });
});
