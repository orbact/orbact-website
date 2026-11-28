import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/content";
import type { Seo } from "@/lib/content/types";
import { buildMetadata } from "@/lib/seo";

/**
 * CMS seo fields → the shared buildMetadata (canonical, Open Graph, Twitter). buildMetadata appends " · Orbact",
 * so a CMS title that already ends in the brand ("Services — Orbact") is trimmed first to avoid doubling it.
 */
export async function pageMetadata(seo: Seo, path: string): Promise<Metadata> {
  const { name } = await getSiteSettings();
  const suffix = ` — ${name}`;
  const title = seo.title?.endsWith(suffix) ? seo.title.slice(0, -suffix.length) : seo.title;
  return buildMetadata({ title, description: seo.description, path, image: seo.ogImage, noindex: seo.noindex });
}
