/** Shared by the server page and the client island (a "use client" module cannot export plain values to the server). */
export const ALL = "all";

export type Filters = { service: string; industry: string };

/** URL-safe facet value, e.g. "Real estate" → "real-estate". */
export const facetSlug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const matchesFilters = (w: { services: readonly string[]; industry: string }, f: Filters) =>
  (f.service === ALL || w.services.includes(f.service)) && (f.industry === ALL || w.industry === f.industry);
