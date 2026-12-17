/** Shared by the server page and the client island (a "use client" module cannot export plain values to the server). */
export const ALL = "all";

export type Filters = { service: string; industry: string };

/** URL-safe facet value, e.g. "Real estate" → "real-estate". */
export const facetSlug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const matchesFilters = (w: { services: readonly string[]; industry: string }, f: Filters) =>
  (f.service === ALL || w.services.includes(f.service)) && (f.industry === ALL || w.industry === f.industry);

/**
 * The Industry filter groups works into a few chips instead of one per industry. Matched by keyword, so an industry
 * added in the CMS later still lands in a sensible group; anything unmatched goes to "other". Order is chip order.
 */
export const INDUSTRY_GROUPS = [
  { value: "robotics-hardware", words: ["robot", "drone", "mobility", "smart home", "manufactur", "hardware", "iot"] },
  { value: "sales-service", words: ["sales", "lead", "customer", "support", "service"] },
  { value: "local-business", words: ["clinic", "dental", "health", "hvac", "plumb", "roof", "solar", "real estate", "insurance", "retail", "food", "scheduling", "restaurant"] },
  { value: "business-software", words: ["software", "operations", "content", "marketing", "commerce", "recruit", "finance"] },
] as const;

export type IndustryGroup = (typeof INDUSTRY_GROUPS)[number]["value"] | "other";

export function industryGroup(industry: string): IndustryGroup {
  const s = industry.toLowerCase();
  return INDUSTRY_GROUPS.find((g) => g.words.some((w) => s.includes(w)))?.value ?? "other";
}

/** Groups present in this list of industries, in chip order. */
export function industryGroupsFor(industries: readonly string[]): IndustryGroup[] {
  const present = new Set(industries.map(industryGroup));
  return [...INDUSTRY_GROUPS.map((g) => g.value), "other" as const].filter((v) => present.has(v));
}
