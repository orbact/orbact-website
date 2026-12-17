import type { Work } from "./types";

/** Robotics leads: hardware builds first, then the other builds, then concepts and samples. */
function workRank(w: Pick<Work, "status" | "deliverables">): number {
  if (w.status === "concept" || w.status === "sample") return 2;
  return w.deliverables?.includes("Hardware prototype") ? 0 : 1;
}

/**
 * Stable sort by rank, so the order set in the CMS (or the seed) still holds inside each group. The home page shows
 * the first three and /works lists in this order, so real hardware comes before written-up concepts in both.
 */
export function sortWorks<T extends Pick<Work, "status" | "deliverables">>(works: T[]): T[] {
  return works
    .map((w, i) => ({ w, i, r: workRank(w) }))
    .sort((a, b) => a.r - b.r || a.i - b.i)
    .map(({ w }) => w);
}
