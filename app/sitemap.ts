import type { MetadataRoute } from "next";
import { getLegalPage, getWorks } from "@/lib/content";
import { absoluteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [works, privacy, terms] = await Promise.all([getWorks(), getLegalPage("privacy"), getLegalPage("terms")]);
  return [
    ...["/", "/services", "/works", "/about", "/contact"].map((path) => ({ url: absoluteUrl(path) })),
    ...works.map((w) => ({ url: absoluteUrl(`/works/${w.slug}`) })),
    // Unapproved legal drafts are noindex, so they stay out of the sitemap until legal review.
    ...[privacy, terms].filter((l) => l.approved).map((l) => ({ url: absoluteUrl(`/${l.slug}`), lastModified: l.updatedAt })),
  ];
}
