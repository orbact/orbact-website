import { getServices, getSiteSettings } from "@/lib/content";
import { renderOgImage } from "@/lib/og/render";

// Static literals: Next reads these exports for the og:image tags.
export const alt = "Orbact: Intelligence. Engineered.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Default share image for every route without its own opengraph-image. */
export default async function Image() {
  const [s, services] = await Promise.all([getSiteSettings(), getServices()]);
  const layers = services
    .filter((x) => x.layer !== "foundation")
    .sort((a, b) => a.order - b.order)
    .map((x) => x.shortTitle)
    .join(" · ");
  return renderOgImage({ title: s.tagline, subtitle: layers });
}
