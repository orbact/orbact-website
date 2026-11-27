import { defineArrayMember, defineField, defineType } from "sanity";
import { isSafeHref, str, strList } from "./fields";

export const link = defineType({
  name: "link",
  title: "Link",
  type: "object",
  fields: [
    str("label", "Label", { required: true, max: 40 }),
    defineField({
      name: "href",
      title: "URL or path",
      type: "string",
      description: "A site path such as /contact, an anchor such as /services#robotics, an https:// URL or mailto:.",
      validation: (r) => r.required().custom(isSafeHref),
    }),
  ],
  preview: { select: { title: "label", subtitle: "href" } },
});

export const imageRef = defineType({
  name: "imageRef",
  title: "Image",
  type: "image",
  fields: [
    defineField({
      name: "alt",
      title: "Alt text",
      type: "string",
      description: "Describe what the image shows for people using screen readers. Required.",
      validation: (r) => r.required().max(200),
    }),
    defineField({
      name: "credit",
      title: "Credit",
      type: "string",
      description: 'Where the image comes from, e.g. "Photo: Name / Unsplash" or "AI-generated visual".',
      validation: (r) => r.max(120),
    }),
  ],
  validation: (r) => r.custom((v: { asset?: unknown } | undefined) => !v || Boolean(v.asset) || "Upload an image file, or clear this field."),
});

export const videoSource = defineType({
  name: "videoSource",
  title: "Video file",
  type: "object",
  fields: [
    defineField({
      name: "file",
      title: "File",
      type: "file",
      options: { accept: "video/webm,video/mp4" },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "type",
      title: "Format",
      type: "string",
      options: { list: ["video/webm", "video/mp4"], layout: "radio" },
      validation: (r) => r.required(),
    }),
  ],
  preview: { select: { title: "type", subtitle: "file.asset.originalFilename" } },
});

export const videoRef = defineType({
  name: "videoRef",
  title: "Video loop",
  type: "object",
  description: "A short muted loop (6–12 s, under 2.5 MB). Add WebM first and MP4 as the fallback.",
  fields: [
    defineField({
      name: "sources",
      title: "Files",
      type: "array",
      of: [defineArrayMember({ type: "videoSource" })],
      validation: (r) => r.required().min(1).max(2),
    }),
    defineField({ name: "poster", title: "Poster image", type: "imageRef", description: "Shown before the video plays and when motion is reduced.", validation: (r) => r.required() }),
    str("label", "Description", { required: true, max: 200, description: "What the loop shows, for screen readers." }),
    str("credit", "Credit", { max: 120 }),
  ],
});

export const seo = defineType({
  name: "seo",
  title: "SEO",
  type: "object",
  options: { collapsible: true, collapsed: true },
  fields: [
    str("title", "Meta title", { max: 70, description: "Shown in search results and browser tabs. Up to 70 characters." }),
    str("description", "Meta description", { rows: 2, max: 160, description: "Up to 160 characters." }),
    defineField({ name: "ogImage", title: "Social share image", type: "imageRef" }),
    defineField({ name: "noindex", title: "Hide from search engines", type: "boolean", initialValue: false }),
  ],
});

/** Title + short text: capabilities, principles, next steps, robotics points, callouts. */
export const titledText = defineType({
  name: "titledText",
  title: "Title and text",
  type: "object",
  fields: [str("title", "Title", { required: true, max: 80 }), str("body", "Text", { required: true, rows: 3, max: 500 })],
});

export const ctaBlock = defineType({
  name: "ctaBlock",
  title: "Call to action",
  type: "object",
  fields: [
    str("title", "Heading", { required: true, max: 80 }),
    str("body", "Text", { required: true, rows: 2, max: 300 }),
    defineField({ name: "primary", title: "Primary button", type: "link", validation: (r) => r.required() }),
    defineField({ name: "secondary", title: "Secondary button", type: "link", validation: (r) => r.required() }),
  ],
});

export const fact = defineType({
  name: "fact",
  title: "Fact",
  type: "object",
  description: "Only true, document-backed facts. Never invented metrics.",
  fields: [
    defineField({ name: "value", title: "Number", type: "number", validation: (r) => r.required().integer().min(0) }),
    str("suffix", "Suffix", { max: 4, description: 'Optional, e.g. "+".' }),
    str("label", "Label", { required: true, max: 60 }),
    str("body", "Explanation", { required: true, rows: 2, max: 200 }),
  ],
  preview: { select: { value: "value", label: "label" }, prepare: ({ value, label }) => ({ title: `${value ?? ""} ${label ?? ""}` }) },
});

export const footerColumn = defineType({
  name: "footerColumn",
  title: "Footer column",
  type: "object",
  fields: [
    str("title", "Heading", { required: true, max: 40 }),
    defineField({ name: "links", title: "Links", type: "array", of: [defineArrayMember({ type: "link" })] }),
  ],
});

export const social = defineType({
  name: "social",
  title: "Social profile",
  type: "object",
  fields: [
    defineField({
      name: "platform",
      title: "Platform",
      type: "string",
      options: {
        list: [
          { title: "LinkedIn", value: "linkedin" },
          { title: "GitHub", value: "github" },
          { title: "Instagram", value: "instagram" },
          { title: "Facebook", value: "facebook" },
          { title: "X", value: "x" },
        ],
      },
      validation: (r) => r.required(),
    }),
    defineField({ name: "url", title: "Profile URL", type: "url", validation: (r) => r.required().uri({ scheme: ["https"] }) }),
  ],
  preview: { select: { title: "platform", subtitle: "url" } },
});

export const internalAgent = defineType({
  name: "internalAgent",
  title: "Internal AI agent",
  type: "object",
  fields: [
    str("name", "Name", { required: true, max: 80 }),
    str("role", "What it does", { required: true, rows: 2, max: 200 }),
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      description: "Mark an agent Assisting only once it is actually supporting real work.",
      options: { list: [{ title: "Assisting", value: "assisting" }, { title: "In development", value: "in-development" }], layout: "radio" },
      initialValue: "in-development",
      validation: (r) => r.required(),
    }),
  ],
  preview: { select: { title: "name", subtitle: "status" } },
});

export const roadmapStage = defineType({
  name: "roadmapStage",
  title: "Roadmap stage",
  type: "object",
  fields: [
    defineField({ name: "stage", title: "Stage", type: "number", options: { list: [1, 2, 3] }, validation: (r) => r.required() }),
    str("title", "Title", { required: true, max: 80 }),
    str("body", "Text", { required: true, rows: 3, max: 400 }),
    defineField({ name: "current", title: "Current stage", type: "boolean", initialValue: false }),
  ],
  preview: { select: { stage: "stage", title: "title" }, prepare: ({ stage, title }) => ({ title: `Stage ${stage ?? "?"}: ${title ?? ""}` }) },
});

export const industry = defineType({
  name: "industry",
  title: "Industry",
  type: "object",
  fields: [str("name", "Name", { required: true, max: 80 }), str("body", "One line", { required: true, rows: 2, max: 240 })],
  preview: { select: { title: "name", subtitle: "body" } },
});

export const legalSection = defineType({
  name: "legalSection",
  title: "Section",
  type: "object",
  fields: [str("heading", "Heading", { required: true, max: 100 }), strList("body", "Paragraphs", { required: true, rows: 4 })],
  preview: { select: { title: "heading" } },
});

export const ecosystemRow = defineType({
  name: "ecosystemRow",
  title: "Marquee row",
  type: "object",
  fields: [strList("items", "Tool names", { required: true, description: "Names only, shown as text. Never logos, never implied partnerships." })],
  preview: { select: { items: "items" }, prepare: ({ items }) => ({ title: (items as string[] | undefined)?.join(" · ") ?? "Empty row" }) },
});

export const objectTypes = [
  link,
  imageRef,
  videoSource,
  videoRef,
  seo,
  titledText,
  ctaBlock,
  fact,
  footerColumn,
  social,
  internalAgent,
  roadmapStage,
  industry,
  legalSection,
  ecosystemRow,
];
