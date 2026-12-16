import type { MetadataRoute } from "next";
import { getLegalPage, getUpdatedAt, getWorks } from "@/lib/content";
import { absoluteUrl } from "@/lib/seo";

// lastModified comes from the CMS edit time, so search engines recrawl what changed; it is left out without the CMS.
const at = (iso: string | undefined) => (iso ? { lastModified: iso } : {});

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [works, privacy, terms, updated] = await Promise.all([getWorks(), getLegalPage("privacy"), getLegalPage("terms"), getUpdatedAt()]);
  return [
    ...["/", "/services", "/works", "/about", "/contact"].map((path) => ({ url: absoluteUrl(path), ...at(updated.pages[path]) })),
    ...works.map((w) => ({ url: absoluteUrl(`/works/${w.slug}`), ...at(updated.works[w.slug]) })),
    // Unapproved legal drafts are noindex, so they stay out of the sitemap until legal review.
    ...[privacy, terms].filter((l) => l.approved).map((l) => ({ url: absoluteUrl(`/${l.slug}`), lastModified: l.updatedAt })),
  ];
}
