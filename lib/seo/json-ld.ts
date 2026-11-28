import "server-only";
import type { Service, SiteSettings } from "@/lib/content/types";
import { absoluteUrl, siteUrl } from "./index";

/** schema.org builders. Render the result with <JsonLd data={…} /> (components/seo/json-ld). */

const orgId = () => `${siteUrl()}/#organization`;

/** Organization + WebSite in one @graph; the root layout renders it once. */
export function siteJsonLd(s: SiteSettings) {
  const url = siteUrl();
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": orgId(),
        name: s.name,
        url,
        logo: absoluteUrl("/apple-icon.png"),
        slogan: s.tagline,
        description: s.description,
        email: s.contactEmail,
        sameAs: s.socials.map((so) => so.url),
        founder: { "@type": "Person", name: s.founder.name, jobTitle: s.founder.role },
        contactPoint: { "@type": "ContactPoint", contactType: "sales", email: s.contactEmail, availableLanguage: ["en"] },
      },
      {
        "@type": "WebSite",
        "@id": `${url}/#website`,
        name: s.name,
        url,
        description: s.description,
        inLanguage: "en",
        publisher: { "@id": orgId() },
      },
    ],
  };
}

/** The service list for /services: an ItemList of Service entries provided by the Organization. */
export function servicesJsonLd(services: Service[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: [...services]
      .sort((a, b) => a.order - b.order)
      .map((s, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "Service",
          name: s.title,
          serviceType: s.shortTitle,
          description: s.summary,
          url: absoluteUrl(`/services#${s.slug}`),
          provider: { "@id": orgId() },
        },
      })),
  };
}

/** Breadcrumbs from root to the current page, e.g. [{ name: "Works", path: "/works" }, { name: w.title, path: … }]. */
export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absoluteUrl(it.path) })),
  };
}
