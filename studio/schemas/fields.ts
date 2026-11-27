import { defineArrayMember, defineField } from "sanity";

// Field helpers shared by every schema. Shapes mirror lib/content/types.ts in the site;
// changing a field here means changing the matching GROQ projection in lib/sanity/queries.ts.

type TextOpts = { required?: boolean; max?: number; rows?: number; description?: string };

export const str = (name: string, title: string, opts: TextOpts = {}) =>
  defineField({
    name,
    title,
    type: opts.rows ? "text" : "string",
    ...(opts.rows ? { rows: opts.rows } : {}),
    description: opts.description,
    validation: (r) => {
      let rule = opts.max ? r.max(opts.max) : r;
      if (opts.required) rule = rule.required();
      return rule;
    },
  });

export const strList = (name: string, title: string, opts: { description?: string; required?: boolean; rows?: number } = {}) =>
  defineField({
    name,
    title,
    type: "array",
    description: opts.description,
    of: [defineArrayMember({ type: opts.rows ? "text" : "string", ...(opts.rows ? { rows: opts.rows } : {}) })],
    validation: (r) => (opts.required ? r.required().min(1) : r),
  });

/** Section label shown as a pill with a dot above a heading. */
export const tag = () => str("tag", "Section tag", { required: true, max: 40, description: 'Short pill label above the heading, e.g. "Services".' });

/** Hidden locale marker, compatible with @sanity/document-internationalization if more languages are added. */
export const language = defineField({
  name: "language",
  title: "Language",
  type: "string",
  initialValue: "en",
  readOnly: true,
  hidden: true,
});

export const seo = defineField({ name: "seo", title: "SEO", type: "seo" });

// Site paths, #anchors, https and mailto only: blocks javascript:/data: URLs at the source.
export const isSafeHref = (v: string | undefined) =>
  !v || /^(\/(?!\/)|#|https:\/\/|mailto:)/i.test(v) || "Use a site path (/about), an https:// URL or mailto:";

export const SERVICE_SLUGS = [
  { title: "Robotics", value: "robotics" },
  { title: "Agentic AI", value: "agentic-ai" },
  { title: "AI Automation", value: "ai-automation" },
  { title: "Custom AI Engineering", value: "custom-ai-engineering" },
];
