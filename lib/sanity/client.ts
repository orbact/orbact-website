import "server-only";
import { createClient, type SanityClient } from "@sanity/client";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;

export const sanityConfig = projectId
  ? {
      projectId,
      dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
      apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2026-11-01",
    }
  : null;

/**
 * Published content, cached by Next's fetch cache and revalidated by tag.
 * useCdn is off on purpose: a refetch right after the publish webhook can hit a not-yet-purged API CDN
 * and Next would then cache the stale result until the next publish.
 */
export const publishedClient: SanityClient | null = sanityConfig
  ? createClient({ ...sanityConfig, useCdn: false, perspective: "published" })
  : null;

// Values that must stay byte-exact (enum values, slugs in arrays, emails, alt text) are kept out of stega.
const NO_STEGA = new Set(["layer", "platform", "contactEmail", "alt", "suffix"]);

/** Drafts + stega for Presentation. Only used while draft mode is on; null when the read token is missing. */
export function getDraftClient(): SanityClient | null {
  const token = process.env.SANITY_API_READ_TOKEN;
  if (!publishedClient || !token) return null;
  return publishedClient.withConfig({
    token,
    perspective: "drafts",
    stega: {
      enabled: true,
      studioUrl: process.env.NEXT_PUBLIC_SANITY_STUDIO_URL || "http://localhost:3333",
      filter: (props) => {
        const last = props.sourcePath.at(-1);
        const parent = props.sourcePath.at(-2);
        if (typeof last === "string" && NO_STEGA.has(last)) return false;
        if (typeof last === "number" && (parent === "services" || parent === "placements")) return false;
        return props.filterDefault(props);
      },
    },
  });
}
