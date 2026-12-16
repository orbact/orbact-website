// GROQ queries. Each projection returns exactly the shapes in lib/content/types.ts
// (GROQ drops null fields, so optional fields come back undefined; required arrays are coalesced to []).
// Singletons are addressed by their fixed _id (see studio/structure.ts and scripts/sanity-seed.mjs);
// missing singleton sections are filled from the seed in lib/content/index.ts.

const IMAGE = `{ "src": asset->url, "alt": coalesce(alt, ""), "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height, credit }`;
const VIDEO = `{ "sources": coalesce(sources[]{ "src": file.asset->url, type }, []), "poster": poster${IMAGE}, label, credit }`;
const SEO = `{ title, description, "ogImage": ogImage${IMAGE}, noindex }`;
const LINK = `{ label, href }`;
const PRINCIPLE = `{ title, body }`;
const CTA = `{ title, body, "primary": primary${LINK}, "secondary": secondary${LINK} }`;

export const siteSettingsQuery = `*[_id == "siteSettings"][0]{
  name, tagline, description, contactEmail,
  "nav": coalesce(nav[]${LINK}, []),
  "primaryCta": primaryCta${LINK},
  "footerColumns": coalesce(footerColumns[]{ title, "links": coalesce(links[]${LINK}, []) }, []),
  "socials": coalesce(socials[]{ platform, url }, []),
  founder{ name, role },
  "seo": seo${SEO}
}`;

export const homePageQuery = `*[_id == "homePage"][0]{
  hero{ pills, tag, title, lead, "primaryCta": primaryCta${LINK}, "secondaryCta": secondaryCta${LINK} },
  statement{ quote, body },
  services{ tag, title, intro, foundationNote },
  process{ tag, title, intro, rule },
  robotics{ tag, title, body, "points": coalesce(points[]${PRINCIPLE}, []), "image": image${IMAGE}, "video": video${VIDEO}, "cta": cta${LINK} },
  works{ tag, title, intro },
  ecosystem{ tag, title, caption, "rows": coalesce(rows[].items, []) },
  models{ title, "items": coalesce(items[]${PRINCIPLE}, []) },
  faq{ tag, title },
  "cta": cta${CTA},
  "seo": seo${SEO}
}`;

export const servicesPageQuery = `*[_id == "servicesPage"][0]{
  hero{ tag, title, lead, "image": image${IMAGE}, "video": video${VIDEO} },
  connect{ tag, title, body, "example": coalesce(example, []) },
  "cta": cta${CTA},
  "seo": seo${SEO}
}`;

const SERVICE = `{
  "slug": slug.current, title, shortTitle, tagline, summary, intro, layer,
  "capabilities": coalesce(capabilities[]${PRINCIPLE}, []),
  "technologies": coalesce(technologies, []),
  "outcomes": coalesce(outcomes, []),
  callout{ title, body },
  "image": image${IMAGE}, "video": video${VIDEO},
  order
}`;

export const servicesQuery = `*[_type == "service" && defined(slug.current)] | order(order asc)${SERVICE}`;
export const serviceQuery = `*[_type == "service" && slug.current == $slug][0]${SERVICE}`;

export const processPhasesQuery = `*[_type == "processPhase"] | order(index asc){ index, title, body, "deliverables": coalesce(deliverables, []) }`;

export const faqsQuery = `*[_type == "faq"] | order(order asc){
  question, answer, "placements": coalesce(placements, [])
}`;

const WORK = `{
  "slug": slug.current, title, status, summary,
  "services": coalesce(services, []), industry,
  "deliverables": coalesce(deliverables, []), "stack": coalesce(stack, []), year,
  "hero": hero${IMAGE}, "gallery": gallery[]${IMAGE},
  "challenge": coalesce(challenge, []), "approach": coalesce(approach, []), "system": coalesce(system, []),
  "checkpoints": coalesce(checkpoints, []), "outcome": coalesce(outcome, []),
  "seo": seo${SEO}
}`;

export const worksQuery = `*[_type == "work" && defined(slug.current)] | order(order asc, title asc)${WORK}`;
export const workQuery = `*[_type == "work" && slug.current == $slug][0]${WORK}`;

export const worksPageQuery = `*[_id == "worksPage"][0]{ hero{ tag, title, lead }, "seo": seo${SEO} }`;

export const aboutPageQuery = `*[_id == "aboutPage"][0]{
  hero{ tag, title, lead, "image": image${IMAGE} },
  mission, vision,
  philosophy{ quote, body },
  model{ title, body, founderNote },
  "agents": coalesce(agents[]{ name, role, status }, []),
  "roadmap": coalesce(roadmap[]{ stage, title, body, "current": coalesce(current, false) }, []),
  "industries": coalesce(industries[]{ name, body }, []),
  "principles": coalesce(principles[]${PRINCIPLE}, []),
  "cta": cta${CTA},
  "seo": seo${SEO}
}`;

export const contactPageQuery = `*[_id == "contactPage"][0]{
  hero{ tag, title, lead },
  "nextSteps": coalesce(nextSteps[]${PRINCIPLE}, []),
  responseNote,
  "seo": seo${SEO}
}`;

export const legalPageQuery = `*[_type == "legalPage" && slug.current == $slug][0]{
  "slug": slug.current, title, updatedAt,
  "approved": coalesce(approved, false),
  "sections": coalesce(sections[]{ heading, "body": coalesce(body, []) }, [])
}`;

export const kbDocumentsQuery = `*[_type == "kbDocument" && defined(body)] | order(title asc){ "id": _id, title, body }`;

/** Last edit time per page document and per work, for sitemap lastModified. */
export const updatedAtQuery = `{
  "pages": *[_id in ["homePage", "servicesPage", "worksPage", "aboutPage", "contactPage"]]{ _id, _updatedAt },
  "works": *[_type == "work" && defined(slug.current)]{ "slug": slug.current, _updatedAt }
}`;
