import "server-only";
import { getServices, getSiteSettings, getWorks } from "@/lib/content";
import { ui } from "@/lib/i18n";
import type { PaletteData, PaletteLink } from "./command-listener";

/** Serialisable palette entries from the CMS (cached reads), passed from the root layout to CommandListener. */
export async function getPaletteData(): Promise<PaletteData> {
  const [s, services, works] = await Promise.all([getSiteSettings(), getServices(), getWorks()]);

  // Home, the nav, then footer-only pages (Privacy, Terms): internal routes, each once, no in-page anchors.
  const pages = new Map<string, PaletteLink>();
  for (const l of [{ label: ui.palette.home, href: "/" }, ...s.nav, ...s.footerColumns.flatMap((c) => c.links)]) {
    if (l.href.startsWith("/") && !l.href.includes("#") && !pages.has(l.href)) pages.set(l.href, { label: l.label, href: l.href });
  }

  return {
    pages: [...pages.values()],
    services: [...services]
      .sort((a, b) => a.order - b.order)
      .map((x) => ({ label: x.title, href: `/services#${x.slug}`, keywords: [x.shortTitle] })),
    works: works.map((w) => ({ label: w.title, href: `/works/${w.slug}`, meta: ui.badge[w.status], keywords: [w.industry] })),
    primaryCta: { label: s.primaryCta.label, href: s.primaryCta.href },
  };
}
