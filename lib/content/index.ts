import "server-only";
import type { QueryParams } from "@sanity/client";
import { draftMode } from "next/headers";
import { getDraftClient, publishedClient } from "../sanity/client";
import * as q from "../sanity/queries";
import { sanityTags } from "../sanity/tags";
import { sendNotice } from "../notify/email";
import * as seed from "./seed";
import { sortWorks } from "./order";
import type {
  AboutPage,
  ContactPage,
  Faq,
  FaqPlacement,
  HomePage,
  KnowledgeDoc,
  LegalPage,
  ProcessPhase,
  Service,
  ServicesPage,
  ServiceSlug,
  SiteSettings,
  Work,
  WorksPage,
} from "./types";

/**
 * Content entry point. Pages and layout import getters from here only.
 * Getters read Sanity when NEXT_PUBLIC_SANITY_PROJECT_ID is set and fall back to the local seed (lib/content/seed)
 * when Sanity is not configured, fails, or has no document yet, so the site always renders.
 */

async function isDraftMode(): Promise<boolean> {
  try {
    return (await draftMode()).isEnabled;
  } catch {
    return false; // outside a request (scripts): published content
  }
}

// At most one alert email per server instance per hour, so an outage does not flood the inbox.
let lastAlert = 0;
function alertFallback(label: string, reason: string) {
  if (process.env.VERCEL_ENV !== "production" || Date.now() - lastAlert < 3_600_000) return;
  lastAlert = Date.now();
  void sendNotice({
    subject: "Orbact site: CMS unreachable, showing built-in text",
    text: `The site could not read "${label}" from Sanity and fell back to the built-in copy.\n\nReason: ${reason}\n\nCheck the Sanity project and its Vercel settings. Edits made in the Studio will not show until this is fixed.`,
  });
}

/** Sanity result, or null when Sanity is unavailable, errors, or has no match. */
async function fetchSanity<T>(label: string, query: string, tags: string[], params: QueryParams = {}): Promise<T | null> {
  if (!publishedClient) return null;
  try {
    if (await isDraftMode()) {
      return await (getDraftClient() ?? publishedClient).fetch<T | null>(query, params, { cache: "no-store" });
    }
    // revalidate is a backstop for missed webhooks (and the first import); publish webhooks revalidate by tag.
    return await publishedClient.fetch<T | null>(query, params, { cache: "force-cache", next: { tags, revalidate: 3600 } });
  } catch (error) {
    const reason = error instanceof Error ? error.message.slice(0, 160) : "unknown error";
    // Stable prefix "[content] Sanity" for a Vercel log alert; email too when Resend is set (lib/notify/email.ts).
    console.error(`[content] Sanity ${label} fetch failed, using seed: ${reason}`);
    alertFallback(label, reason);
    return null;
  }
}

/** One document. A missing top-level section falls back to the seed instead of breaking the page. */
async function singleton<T extends object>(type: string, query: string, fallback: T, slug?: string): Promise<T> {
  const doc = await fetchSanity<Partial<T>>(type, query, sanityTags(type, slug), slug ? { slug } : {});
  return doc ? { ...fallback, ...doc } : fallback;
}

/** A whole collection; the seed is used only while the collection is empty. */
async function collection<T>(type: string, query: string, fallback: T[]): Promise<T[]> {
  const docs = await fetchSanity<T[]>(type, query, sanityTags(type));
  return docs?.length ? docs : fallback;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  return singleton("siteSettings", q.siteSettingsQuery, seed.siteSettings);
}

export async function getHomePage(): Promise<HomePage> {
  const home = await singleton("homePage", q.homePageQuery, seed.homePage);
  // GROQ returns null for a section the published document does not have yet; use the seed until it does.
  return { ...home, models: home.models ?? seed.homePage.models };
}

export async function getServicesPage(): Promise<ServicesPage> {
  return singleton("servicesPage", q.servicesPageQuery, seed.servicesPage);
}

export async function getServices(): Promise<Service[]> {
  return collection("service", q.servicesQuery, seed.services);
}

export async function getService(slug: ServiceSlug): Promise<Service | null> {
  return (await getServices()).find((s) => s.slug === slug) ?? null;
}

export async function getProcessPhases(): Promise<ProcessPhase[]> {
  return collection("processPhase", q.processPhasesQuery, seed.processPhases);
}

export async function getFaqs(placement?: FaqPlacement): Promise<Faq[]> {
  const all = await collection<Faq>("faq", q.faqsQuery, seed.faqs);
  return placement ? all.filter((f) => f.placements.includes(placement)) : all;
}

export async function getWorksPage(): Promise<WorksPage> {
  return singleton("worksPage", q.worksPageQuery, seed.worksPage);
}

export async function getWorks(): Promise<Work[]> {
  return sortWorks(await collection("work", q.worksQuery, seed.works));
}

/** Looked up in the same list as getWorks, so a work deleted in the CMS never resurfaces from the seed. */
export async function getWork(slug: string): Promise<Work | null> {
  return (await getWorks()).find((w) => w.slug === slug) ?? null;
}

export async function getAboutPage(): Promise<AboutPage> {
  return singleton("aboutPage", q.aboutPageQuery, seed.aboutPage);
}

export async function getContactPage(): Promise<ContactPage> {
  return singleton("contactPage", q.contactPageQuery, seed.contactPage);
}

export type UpdatedAt = { pages: Record<string, string>; works: Record<string, string> };

/** CMS edit times for the sitemap (page path or work slug → ISO date). Empty without Sanity: the sitemap omits dates. */
export async function getUpdatedAt(): Promise<UpdatedAt> {
  type Row = { pages?: { _id: string; _updatedAt: string }[]; works?: { slug: string; _updatedAt: string }[] };
  const r = await fetchSanity<Row>("updatedAt", q.updatedAtQuery, ["sanity"]);
  const path: Record<string, string> = { homePage: "/", servicesPage: "/services", worksPage: "/works", aboutPage: "/about", contactPage: "/contact" };
  return {
    pages: Object.fromEntries((r?.pages ?? []).filter((p) => path[p._id]).map((p) => [path[p._id]!, p._updatedAt])),
    works: Object.fromEntries((r?.works ?? []).map((w) => [w.slug, w._updatedAt])),
  };
}

export async function getLegalPage(slug: LegalPage["slug"]): Promise<LegalPage> {
  const fallback = seed.legalPages.find((p) => p.slug === slug) ?? seed.legalPages[0]!;
  return singleton("legalPage", q.legalPageQuery, fallback, slug);
}

// Keys whose values are markup plumbing, not knowledge.
const NOT_TEXT = new Set(["href", "seo", "order", "slug", "layer", "placements"]);

function toText(value: unknown): string[] {
  if (typeof value === "string") return value ? [value] : [];
  if (typeof value === "number") return [String(value)];
  if (Array.isArray(value)) return value.flatMap(toText);
  if (value && typeof value === "object") {
    if ("src" in value || "sources" in value) return []; // ImageRef / VideoRef
    return Object.entries(value).flatMap(([key, v]) => (NOT_TEXT.has(key) ? [] : toText(v)));
  }
  return [];
}

const text = (value: unknown) => toText(value).join("\n");
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

/** Plain-text documents for the chatbot index: the company profile plus every published page, service, work and FAQ. */
export async function getKnowledgeDocs(): Promise<KnowledgeDoc[]> {
  const [site, home, servicesPage, services, phases, faqs, worksPage, works, about, contact, privacy, terms, kb] =
    await Promise.all([
      getSiteSettings(),
      getHomePage(),
      getServicesPage(),
      getServices(),
      getProcessPhases(),
      getFaqs(),
      getWorksPage(),
      getWorks(),
      getAboutPage(),
      getContactPage(),
      getLegalPage("privacy"),
      getLegalPage("terms"),
      fetchSanity<{ id: string; title: string; body: string }[]>("kbDocument", q.kbDocumentsQuery, sanityTags("kbDocument")),
    ]);

  const page = (sourceId: string, title: string, url: string, value: unknown): KnowledgeDoc => ({
    sourceType: "page",
    sourceId,
    title,
    url,
    text: text(value),
  });

  return [
    { sourceType: "company", sourceId: "company-profile", title: "Orbact company profile", text: seed.companyProfile },
    {
      sourceType: "settings",
      sourceId: "site-settings",
      title: "Contact details",
      url: "/contact",
      text: [
        site.description,
        `Public contact email: ${site.contactEmail}`,
        `Founder: ${site.founder.name}, ${site.founder.role}`,
        `Social profiles: ${site.socials.map((s) => `${s.platform} ${s.url}`).join(", ")}`,
      ].join("\n"),
    },
    page("home", "Home", "/", home),
    page("services", "Services", "/services", servicesPage),
    page("works", "Works", "/works", worksPage),
    page("about", "About", "/about", about),
    page("contact", "Contact", "/contact", contact),
    ...services.map((s): KnowledgeDoc => ({
      sourceType: "service",
      sourceId: s.slug,
      title: s.title,
      url: `/services#${s.slug}`,
      text: text(s),
    })),
    {
      sourceType: "process",
      sourceId: "process",
      title: "How Orbact works: the six engineering phases",
      url: "/#process",
      text: phases.map((p) => `${p.index}. ${p.title}: ${p.body} Deliverables: ${p.deliverables.join(", ")}.`).join("\n"),
    },
    ...faqs.map((f): KnowledgeDoc => ({
      sourceType: "faq",
      sourceId: slugify(f.question),
      title: f.question,
      text: `${f.question}\n${f.answer}`,
    })),
    ...works.map((w): KnowledgeDoc => ({
      sourceType: "work",
      sourceId: w.slug,
      title: w.title,
      url: `/works/${w.slug}`,
      text: [
        w.status === "client"
          ? "Client project."
          : w.status === "build"
            ? "This is an Orbact build: a system Orbact built itself, not a delivered client project."
            : `This is a ${w.status} build: an illustrative example, not a delivered client project.`,
        text(w),
      ].join("\n"),
    })),
    // Unapproved legal drafts stay out of the assistant's answers until legal review.
    ...[privacy, terms]
      .filter((l) => l.approved)
      .map((l): KnowledgeDoc => ({ sourceType: "legal", sourceId: l.slug, title: l.title, url: `/${l.slug}`, text: text(l.sections) })),
    ...(kb ?? []).map((d): KnowledgeDoc => ({ sourceType: "kb", sourceId: d.id, title: d.title, text: d.body })),
  ];
}
