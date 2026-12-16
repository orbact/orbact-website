import "server-only";
import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/content";
import type { ImageRef } from "@/lib/content/types";
import { serverEnv } from "@/lib/env";

/** Canonical origin: NEXT_PUBLIC_SITE_URL, else the Vercel production host, else this deployment's host. */
export function siteUrl(): string {
  const env = serverEnv();
  if (env.NEXT_PUBLIC_SITE_URL) return new URL(env.NEXT_PUBLIC_SITE_URL).origin;
  const host = env.VERCEL_PROJECT_PRODUCTION_URL ?? env.VERCEL_URL;
  return host ? `https://${host.toLowerCase()}` : "http://localhost:3000";
}

/** Absolute URL for a site path ("/works/x") or an already absolute URL (cdn.sanity.io). */
export function absoluteUrl(path: string): string {
  return new URL(path, siteUrl()).toString();
}

/** The route of app/opengraph-image.tsx (1200×630), used when a page has no image of its own. */
export const DEFAULT_OG_IMAGE = "/opengraph-image";

type SeoInput = {
  /** Page title without the site name; the layout's template adds " · Orbact". Omit for the home page. */
  title?: string;
  /** A full title used as-is (the home page's own search title). Wins over `title`. */
  absoluteTitle?: string;
  description?: string;
  /** Route path, e.g. "/services". Becomes the canonical URL. */
  path: string;
  image?: ImageRef;
  noindex?: boolean;
};

/**
 * Page metadata with canonical, Open Graph and Twitter. Next merges metadata shallowly, so a page's openGraph
 * replaces the layout's whole object: this always sets images (the default OG route when none is given) and
 * leaves `robots` out unless noindex, so the site-wide setting from the layout still applies.
 */
export async function buildMetadata({ title, absoluteTitle, description, path, image, noindex }: SeoInput): Promise<Metadata> {
  const s = await getSiteSettings();
  const fullTitle = absoluteTitle ?? (title ? `${title} · ${s.name}` : (s.seo.title ?? s.name));
  const desc = description ?? s.seo.description ?? s.description;
  const images = [
    image
      ? { url: image.src, width: image.width, height: image.height, alt: image.alt }
      : { url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: `${s.name}: ${s.tagline}` },
  ];
  return {
    title: !absoluteTitle && title ? title : { absolute: fullTitle },
    description: desc,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: s.name, locale: "en_US", url: path, title: fullTitle, description: desc, images },
    // Twitter images are filled from openGraph.images by Next when not set here.
    twitter: { card: "summary_large_image", title: fullTitle, description: desc },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}
