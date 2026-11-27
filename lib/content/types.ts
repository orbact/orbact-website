/**
 * Content contract shared by pages, the Sanity schema (studio/) and the local seed (lib/content/seed).
 * Sanity is the source of truth; the seed mirrors it so the site renders before/without the CMS.
 * Change a shape here first, then the schema, then the queries.
 */

export type Link = { label: string; href: string };

/** Local path under /public or a cdn.sanity.io URL. Alt text is required (empty string only for decorative). */
export type ImageRef = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Provenance line, e.g. "Photo: Name / Unsplash" or "AI-generated illustration". */
  credit?: string;
};

export type VideoRef = {
  /** Sources in priority order (webm first, mp4 fallback). */
  sources: { src: string; type: "video/webm" | "video/mp4" }[];
  poster: ImageRef;
  /** Accessible description of what the loop shows. */
  label: string;
  credit?: string;
};

export type Seo = {
  title?: string;
  description?: string;
  ogImage?: ImageRef;
  noindex?: boolean;
};

export type SocialPlatform = "linkedin" | "github" | "instagram" | "facebook" | "x";

export type SiteSettings = {
  name: string;
  tagline: string;
  description: string;
  /** Public customer contact address. */
  contactEmail: string;
  nav: Link[];
  primaryCta: Link;
  footerColumns: { title: string; links: Link[] }[];
  socials: { platform: SocialPlatform; url: string }[];
  founder: { name: string; role: string };
  seo: Seo;
};

export type ServiceSlug = "robotics" | "agentic-ai" | "ai-automation" | "custom-ai-engineering";

export type Service = {
  slug: ServiceSlug;
  title: string;
  shortTitle: string;
  tagline: string;
  summary: string;
  intro: string;
  /** Where it sits in the system: flow (automation), reasoning (agents), physical (robotics), foundation (engineering). */
  layer: "flow" | "reasoning" | "physical" | "foundation";
  capabilities: { title: string; body: string }[];
  technologies: string[];
  outcomes: string[];
  callout: { title: string; body: string };
  image?: ImageRef;
  video?: VideoRef;
  order: number;
};

export type ProcessPhase = { index: number; title: string; body: string; deliverables: string[] };

export type FaqPlacement = "home" | "services" | "contact";
export type Faq = { question: string; answer: string; placements: FaqPlacement[] };

export type WorkStatus = "concept" | "sample" | "client";

export type Work = {
  slug: string;
  title: string;
  status: WorkStatus;
  summary: string;
  services: ServiceSlug[];
  industry: string;
  deliverables: string[];
  stack: string[];
  year?: string;
  hero: ImageRef;
  gallery?: ImageRef[];
  challenge: string[];
  approach: string[];
  system: string[];
  checkpoints: string[];
  outcome: string[];
  seo?: Seo;
};

export type InternalAgent = { name: string; role: string; status: "assisting" | "in-development" };
export type RoadmapStage = { stage: 1 | 2 | 3; title: string; body: string; current: boolean };
export type Industry = { name: string; body: string };
export type Principle = { title: string; body: string };
/** Only document-backed facts (DESIGN.md §5.14). Never invented metrics. */
export type Fact = { value: number; suffix?: string; label: string; body: string };

export type HomePage = {
  hero: { tag: string; title: string; lead: string; primaryCta: Link; secondaryCta: Link };
  statement: { quote: string; body: string };
  services: { tag: string; title: string; intro: string; foundationNote: string };
  process: { tag: string; title: string; intro: string; rule: string };
  robotics: {
    tag: string;
    title: string;
    body: string;
    points: Principle[];
    image: ImageRef;
    video?: VideoRef;
    cta: Link;
  };
  works: { tag: string; title: string; intro: string };
  ecosystem: { tag: string; title: string; caption: string; rows: string[][] };
  facts: { tag: string; title: string; items: Fact[] };
  faq: { tag: string; title: string };
  cta: { title: string; body: string; primary: Link; secondary: Link };
  seo: Seo;
};

export type ServicesPage = {
  hero: { tag: string; title: string; lead: string; image?: ImageRef; video?: VideoRef };
  connect: { tag: string; title: string; body: string; example: string[] };
  cta: { title: string; body: string; primary: Link; secondary: Link };
  seo: Seo;
};

export type AboutPage = {
  hero: { tag: string; title: string; lead: string; image?: ImageRef };
  mission: string;
  vision: string;
  philosophy: { quote: string; body: string };
  model: { title: string; body: string; founderNote: string };
  agents: InternalAgent[];
  roadmap: RoadmapStage[];
  industries: Industry[];
  principles: Principle[];
  cta: { title: string; body: string; primary: Link; secondary: Link };
  seo: Seo;
};

export type WorksPage = { hero: { tag: string; title: string; lead: string }; seo: Seo };

export type ContactPage = {
  hero: { tag: string; title: string; lead: string };
  nextSteps: Principle[];
  responseNote?: string;
  seo: Seo;
};

/** Plain-text source for the chatbot index (maps to kb_chunks.source_type / source_id). */
export type KnowledgeDoc = {
  sourceType: "company" | "settings" | "page" | "service" | "process" | "faq" | "work" | "legal" | "kb";
  sourceId: string;
  title: string;
  url?: string;
  text: string;
};

export type LegalPage = {
  slug: "privacy" | "terms";
  title: string;
  updatedAt: string;
  /** Unapproved drafts render with a banner and noindex. */
  approved: boolean;
  sections: { heading: string; body: string[] }[];
};
