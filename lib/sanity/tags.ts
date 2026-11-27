/**
 * Cache tags for CMS fetches: `sanity`, `sanity:<type>`, `sanity:<type>:<slug>`.
 * Getters tag their fetches with these; /api/revalidate derives the same tags from the webhook body `{ _type, slug }`.
 */
export function sanityTags(type: string, slug?: string): string[] {
  return slug ? ["sanity", `sanity:${type}`, `sanity:${type}:${slug}`] : ["sanity", `sanity:${type}`];
}
