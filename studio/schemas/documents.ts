import { defineArrayMember, defineField, defineType } from "sanity";
import { SERVICE_SLUGS, language, seo, str, strList, tag } from "./fields";

const section = (name: string, title: string, fields: ReturnType<typeof defineField>[], description?: string) =>
  defineField({ name, title, type: "object", description, options: { collapsible: true, collapsed: false }, fields });

const items = (name: string, title: string, type: string, opts: { description?: string; min?: number; max?: number } = {}) =>
  defineField({
    name,
    title,
    type: "array",
    description: opts.description,
    of: [defineArrayMember({ type })],
    validation: (r) => {
      const rule = opts.min ? r.required().min(opts.min) : r;
      return opts.max ? rule.max(opts.max) : rule;
    },
  });

const field = (name: string, title: string, type: string, opts: { required?: boolean; description?: string } = {}) =>
  defineField({ name, title, type, description: opts.description, validation: (r) => (opts.required ? r.required() : r) });

const heading = () => str("title", "Heading", { required: true, max: 120 });
const lead = () => str("lead", "Lead paragraph", { required: true, rows: 3, max: 320 });

// ---------- Singletons (fixed _id = type name) ----------

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  fields: [
    str("name", "Company name", { required: true, max: 40 }),
    str("tagline", "Tagline", { required: true, max: 80 }),
    str("description", "Short description", { required: true, rows: 3, max: 320, description: "Used as the default meta description and by the assistant." }),
    defineField({
      name: "contactEmail",
      title: "Public contact email",
      type: "string",
      description: "Shown on the site. Notifications go to a separate, non-public address.",
      validation: (r) => r.required().email(),
    }),
    items("nav", "Main navigation", "link", { min: 1 }),
    field("primaryCta", "Header button", "link", { required: true }),
    items("footerColumns", "Footer columns", "footerColumn"),
    items("socials", "Social profiles", "social"),
    section("founder", "Founder", [str("name", "Name", { required: true, max: 80 }), str("role", "Role", { required: true, max: 80 })]),
    seo,
    language,
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});

export const homePage = defineType({
  name: "homePage",
  title: "Home page",
  type: "document",
  fields: [
    section("hero", "Hero", [
      defineField({
        name: "pills",
        title: "Hero pills",
        type: "array",
        description: "Short labels shown as pills with the headline. Add, remove, edit or drag to reorder. Three pills float around the headline on wide screens; more sit in a row under it.",
        of: [defineArrayMember({ type: "string", validation: (r) => r.required().max(24) })],
        validation: (r) => [r.required().min(1), r.max(10).warning("More than 10 pills crowds the headline."), r.unique()],
      }),
      // Legacy one-line pills ("Robotics · Agentic AI · AI Automation"); read only when Hero pills is empty.
      { ...str("tag", "Legacy pills", { max: 40 }), hidden: true },
      str("title", "Heading", { required: true, max: 60 }),
      lead(),
      field("primaryCta", "Primary button", "link", { required: true }),
      field("secondaryCta", "Secondary button", "link", { required: true }),
    ]),
    section("statement", "Statement", [
      str("quote", "Statement", { required: true, max: 120, description: "Revealed word by word at display size." }),
      str("body", "Positioning paragraph", { required: true, rows: 4, max: 500 }),
    ]),
    section("services", "Services intro", [
      tag(),
      heading(),
      str("intro", "Intro", { required: true, rows: 3, max: 320 }),
      str("foundationNote", "Foundation strip", { required: true, max: 160, description: "Caption for the custom AI engineering strip under the three layers." }),
    ]),
    section("process", "How we work", [
      tag(),
      heading(),
      str("intro", "Intro", { required: true, rows: 2, max: 240 }),
      str("rule", "Closing rule", { required: true, rows: 2, max: 240 }),
    ], "The six phases themselves are edited under Company → Process phases."),
    section("robotics", "Robotics slab", [
      tag(),
      heading(),
      str("body", "Text", { required: true, rows: 3, max: 400 }),
      items("points", "Safety points", "titledText", { min: 1, description: "Keep these safety-first. Don't claim delivered robotics projects." }),
      field("image", "Image", "imageRef", { required: true }),
      field("cta", "Link", "link", { required: true }),
    ]),
    section("works", "Selected work intro", [tag(), heading(), str("intro", "Intro", { required: true, rows: 2, max: 240 })]),
    section("ecosystem", "Tools marquee", [
      tag(),
      heading(),
      str("caption", "Caption", { required: true, max: 120 }),
      items("rows", "Rows", "ecosystemRow", { min: 1 }),
    ]),
    section("models", "Ways to work", [
      heading(),
      items("items", "Engagement models", "titledText", {
        min: 1,
        max: 3,
        description: "How a project can start, from the company profile's business model. The middle card is orange. No prices.",
      }),
    ]),
    section("faq", "FAQ intro", [tag(), heading()], "Questions are edited under FAQ; tick “Home” on a question to show it here."),
    field("cta", "Closing call to action", "ctaBlock", { required: true }),
    seo,
    language,
  ],
  preview: { prepare: () => ({ title: "Home page" }) },
});

export const servicesPage = defineType({
  name: "servicesPage",
  title: "Services page",
  type: "document",
  fields: [
    section("hero", "Hero", [tag(), heading(), lead(), field("image", "Image", "imageRef"), field("video", "Video loop", "videoRef")]),
    section("connect", "How they connect", [
      tag(),
      heading(),
      str("body", "Text", { required: true, rows: 4, max: 500 }),
      strList("example", "Example chain", { required: true, description: "One step per line, in order." }),
    ]),
    field("cta", "Closing call to action", "ctaBlock", { required: true }),
    seo,
    language,
  ],
  preview: { prepare: () => ({ title: "Services page" }) },
});

export const worksPage = defineType({
  name: "worksPage",
  title: "Works page",
  type: "document",
  fields: [section("hero", "Hero", [tag(), heading(), lead()]), seo, language],
  preview: { prepare: () => ({ title: "Works page" }) },
});

export const aboutPage = defineType({
  name: "aboutPage",
  title: "About page",
  type: "document",
  fields: [
    section("hero", "Hero", [tag(), heading(), lead(), field("image", "Image", "imageRef")]),
    str("mission", "Mission", { required: true, rows: 3, max: 400 }),
    str("vision", "Vision", { required: true, rows: 3, max: 400 }),
    section("philosophy", "Philosophy", [str("quote", "Statement", { required: true, max: 120 }), str("body", "Text", { required: true, rows: 3, max: 400 })]),
    section("model", "Founder-led, AI-assisted", [
      heading(),
      str("body", "Text", { required: true, rows: 4, max: 600 }),
      str("founderNote", "Founder note", { required: true, rows: 3, max: 400 }),
    ]),
    items("agents", "Internal AI agents", "internalAgent", { description: "They extend the founder's work; they never replace judgment or accountability." }),
    items("roadmap", "Roadmap", "roadmapStage", { description: "Three stages; tick “Current” on exactly one." }),
    items("industries", "Who we serve", "industry"),
    items("principles", "Why Orbact", "titledText"),
    field("cta", "Closing call to action", "ctaBlock", { required: true }),
    seo,
    language,
  ],
  preview: { prepare: () => ({ title: "About page" }) },
});

export const contactPage = defineType({
  name: "contactPage",
  title: "Contact page",
  type: "document",
  fields: [
    section("hero", "Hero", [tag(), heading(), lead()]),
    items("nextSteps", "What happens next", "titledText", { min: 1 }),
    str("responseNote", "Response time note", {
      max: 160,
      description: 'Optional, e.g. "We reply within two business days." Only add a promise you can always keep.',
    }),
    seo,
    language,
  ],
  preview: { prepare: () => ({ title: "Contact page" }) },
});

// ---------- Collections ----------

export const service = defineType({
  name: "service",
  title: "Service",
  type: "document",
  fields: [
    str("title", "Title", { required: true, max: 80 }),
    str("shortTitle", "Short title", { required: true, max: 30, description: "Used in tabs and the footer." }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      description: "Fixed: the site links to these four sections by slug.",
      options: { source: "shortTitle" },
      validation: (r) =>
        r.required().custom((v: { current?: string } | undefined) =>
          !v?.current || SERVICE_SLUGS.some((s) => s.value === v.current) || `Use one of: ${SERVICE_SLUGS.map((s) => s.value).join(", ")}`,
        ),
    }),
    str("tagline", "Tagline", { required: true, max: 80 }),
    str("summary", "Summary", { required: true, rows: 2, max: 240, description: "One or two lines for cards." }),
    str("intro", "Intro", { required: true, rows: 4, max: 600 }),
    defineField({
      name: "layer",
      title: "Layer",
      type: "string",
      description: "Where it sits in the system.",
      options: {
        list: [
          { title: "Flow (automation)", value: "flow" },
          { title: "Reasoning (agents)", value: "reasoning" },
          { title: "Physical (robotics)", value: "physical" },
          { title: "Foundation (engineering)", value: "foundation" },
        ],
        layout: "radio",
      },
      validation: (r) => r.required(),
    }),
    items("capabilities", "Capabilities", "titledText", { min: 1 }),
    strList("technologies", "Tools we work with", { description: "Names only. Never certifications or partnerships we don't hold." }),
    defineField({
      name: "outcomes",
      title: "Outcomes",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      description: 'Start each with "Can help…". Never promise or quantify results; the page adds "Results are measured per project."',
      validation: (r) =>
        r.custom((list: string[] | undefined) => (list ?? []).every((s) => s.startsWith("Can help")) || 'Start every outcome with "Can help".'),
    }),
    field("callout", "Callout", "titledText", { required: true, description: "Safety & simulation-first, Supervised autonomy, Human review built in, Built to last." }),
    field("image", "Image", "imageRef"),
    field("video", "Video loop", "videoRef"),
    defineField({ name: "order", title: "Order", type: "number", description: "Lower numbers show first.", validation: (r) => r.required().integer() }),
    language,
  ],
  orderings: [{ title: "Order", name: "orderAsc", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "tagline" } },
});

export const processPhase = defineType({
  name: "processPhase",
  title: "Process phase",
  type: "document",
  fields: [
    defineField({ name: "index", title: "Number", type: "number", validation: (r) => r.required().integer().min(1).max(6) }),
    str("title", "Title", { required: true, max: 40 }),
    str("body", "Text", { required: true, rows: 3, max: 320 }),
    strList("deliverables", "Deliverables", { description: "Short chips. No durations: we don't promise timelines." }),
    language,
  ],
  orderings: [{ title: "Number", name: "indexAsc", by: [{ field: "index", direction: "asc" }] }],
  preview: { select: { index: "index", title: "title" }, prepare: ({ index, title }) => ({ title: `${String(index ?? "?").padStart(2, "0")} ${title ?? ""}` }) },
});

export const faq = defineType({
  name: "faq",
  title: "FAQ",
  type: "document",
  fields: [
    str("question", "Question", { required: true, max: 140 }),
    str("answer", "Answer", { required: true, rows: 5, max: 800, description: "No prices, timelines or guarantees." }),
    defineField({
      name: "placements",
      title: "Show on",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      options: {
        list: [
          { title: "Home", value: "home" },
          { title: "Services", value: "services" },
          { title: "Contact", value: "contact" },
        ],
        layout: "grid",
      },
      validation: (r) => r.required().min(1),
    }),
    defineField({ name: "order", title: "Order", type: "number", description: "Lower numbers show first.", initialValue: 100 }),
    language,
  ],
  orderings: [{ title: "Order", name: "orderAsc", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "question", placements: "placements" }, prepare: ({ title, placements }) => ({ title, subtitle: (placements as string[] | undefined)?.join(", ") }) },
});

const paragraphs = (name: string, title: string, description?: string) => strList(name, title, { required: true, rows: 3, description });

// Orbact builds may leave a case-study section empty until it is documented; the page then skips it.
const buildOptional = (name: string, title: string, description?: string) =>
  defineField({
    ...strList(name, title, { rows: 3, description }),
    validation: (r) =>
      r.custom((v: unknown, ctx) =>
        (ctx.document as { status?: string } | undefined)?.status === "build" || (Array.isArray(v) && v.length > 0) ? true : "Required",
      ),
  });

export const work = defineType({
  name: "work",
  title: "Work",
  type: "document",
  groups: [
    { name: "card", title: "Card", default: true },
    { name: "story", title: "Case study" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    { ...str("title", "Title", { required: true, max: 90 }), group: "card" },
    defineField({ name: "slug", title: "Slug", type: "slug", group: "card", options: { source: "title", maxLength: 80 }, validation: (r) => r.required() }),
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      group: "card",
      description:
        "Concept, Sample and Orbact build entries carry a badge and a banner. Orbact build is a real system Orbact built itself. Use Client only for real, delivered work the client agreed to show.",
      options: {
        list: [
          { title: "Concept", value: "concept" },
          { title: "Sample", value: "sample" },
          { title: "Orbact build", value: "build" },
          { title: "Client", value: "client" },
        ],
        layout: "radio",
      },
      validation: (r) => r.required(),
    }),
    { ...str("summary", "Summary", { required: true, rows: 3, max: 300 }), group: "card" },
    defineField({
      name: "services",
      title: "Services",
      type: "array",
      group: "card",
      of: [defineArrayMember({ type: "string" })],
      options: { list: SERVICE_SLUGS, layout: "grid" },
      validation: (r) => r.required().min(1),
    }),
    { ...str("industry", "Industry", { required: true, max: 60 }), group: "card" },
    { ...strList("deliverables", "Deliverables", { required: true }), group: "card" },
    { ...strList("stack", "Stack", { description: "Tools used, as names only." }), group: "card" },
    { ...str("year", "Year", { max: 4 }), group: "card" },
    { ...field("hero", "Hero image", "imageRef", { required: true }), group: "card" },
    defineField({ name: "gallery", title: "Gallery", type: "array", group: "story", of: [defineArrayMember({ type: "imageRef" })] }),
    { ...buildOptional("challenge", "Challenge"), group: "story" },
    { ...buildOptional("approach", "Approach"), group: "story" },
    { ...paragraphs("system", "System", "What was built, part by part."), group: "story" },
    { ...buildOptional("checkpoints", "Human checkpoints", "Where a person approves, overrides or takes over."), group: "story" },
    { ...buildOptional("outcome", "Outcome", "Qualitative for concept and sample work. No numbers you can't evidence."), group: "story" },
    { ...seo, group: "seo" },
    defineField({ name: "order", title: "Order", type: "number", group: "card", description: "Lower numbers show first.", initialValue: 100 }),
    language,
  ],
  orderings: [{ title: "Order", name: "orderAsc", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "title", status: "status", media: "hero" }, prepare: ({ title, status, media }) => ({ title, subtitle: status, media }) },
});

export const legalPage = defineType({
  name: "legalPage",
  title: "Legal page",
  type: "document",
  fields: [
    str("title", "Title", { required: true, max: 80 }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      readOnly: true,
      description: "Fixed: privacy or terms.",
      validation: (r) =>
        r.required().custom((v: { current?: string } | undefined) => !v?.current || ["privacy", "terms"].includes(v.current) || "Use privacy or terms"),
    }),
    defineField({ name: "updatedAt", title: "Last updated", type: "date", validation: (r) => r.required() }),
    defineField({
      name: "approved",
      title: "Approved after legal review",
      type: "boolean",
      initialValue: false,
      description: "Leave off until a lawyer has reviewed the text. Unapproved pages show a “Draft — needs legal review” banner and are hidden from search engines.",
    }),
    items("sections", "Sections", "legalSection", { min: 1 }),
    language,
  ],
  preview: { select: { title: "title", approved: "approved" }, prepare: ({ title, approved }) => ({ title, subtitle: approved ? "Approved" : "Draft — needs legal review" }) },
});

export const kbDocument = defineType({
  name: "kbDocument",
  title: "Knowledge document",
  type: "document",
  description: "Extra facts for the chat assistant. Published documents are indexed; nothing here appears on the site.",
  fields: [
    str("title", "Title", { required: true, max: 120 }),
    str("body", "Text", {
      required: true,
      rows: 12,
      description: "Plain text the assistant may quote. No prices, guarantees, secrets or personal data.",
    }),
    language,
  ],
});

export const singletonTypes = ["siteSettings", "homePage", "servicesPage", "worksPage", "aboutPage", "contactPage"] as const;

export const documentTypes = [
  siteSettings,
  homePage,
  servicesPage,
  worksPage,
  aboutPage,
  contactPage,
  service,
  processPhase,
  faq,
  work,
  legalPage,
  kbDocument,
];
