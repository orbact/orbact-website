// Converts the local seed (lib/content/seed) into studio/seed/production.ndjson (everything) and
// studio/seed/orbact-builds.ndjson (Orbact build works only) for `sanity dataset import`.
// Deterministic: fixed _ids (singletons use their type name), index-based _keys, no timestamps.
// Local images and videos become `_sanityAsset: "image@file://…"` so the import uploads them. Those paths are
// absolute to this machine, so the files are generated, not committed (studio/seed/ is gitignored).
// Usage: npm --prefix studio run seed (the studio's import:builds scripts run it first).
import assert from "node:assert/strict";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// The seed uses bundler-style extensionless imports; resolve them to .ts for Node's built-in type stripping.
registerHooks({
  resolve(specifier, context, next) {
    try {
      return next(specifier, context);
    } catch (error) {
      if (specifier.startsWith(".") && !/\.[cm]?[jt]s$/.test(specifier)) return next(`${specifier}.ts`, context);
      throw error;
    }
  },
});

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const seed = await import(pathToFileURL(join(root, "lib/content/seed/index.ts")).href);

// Array field name -> Sanity object type of its members (see studio/schemas/objects.ts).
const MEMBER_TYPE = {
  nav: "link",
  links: "link",
  footerColumns: "footerColumn",
  socials: "social",
  capabilities: "titledText",
  points: "titledText",
  principles: "titledText",
  nextSteps: "titledText",
  items: "fact",
  agents: "internalAgent",
  roadmap: "roadmapStage",
  industries: "industry",
  sections: "legalSection",
  rows: "ecosystemRow",
};

const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const isImage = (v) => isObject(v) && typeof v.src === "string" && "alt" in v && "width" in v;
const isVideo = (v) => isObject(v) && Array.isArray(v.sources) && "poster" in v;
const isLink = (v) => isObject(v) && Object.keys(v).sort().join() === "href,label";
const isCta = (v) => isObject(v) && "primary" in v && "secondary" in v;

function asset(kind, src) {
  if (/^https:\/\//.test(src)) return `${kind}@${src}`;
  const file = join(root, "public", src);
  assert.ok(existsSync(file), `Missing ${kind} file for ${src}`);
  return `${kind}@${pathToFileURL(file).href}`;
}

function convert(value, key) {
  if (Array.isArray(value)) {
    return value.map((item, i) => {
      if (!isObject(item)) return item;
      const out = { _key: `k${i}`, ...convert(item, key) };
      return MEMBER_TYPE[key] ? { ...out, _type: MEMBER_TYPE[key] } : out;
    });
  }
  if (!isObject(value)) return value;
  if (isImage(value)) return { _type: "imageRef", _sanityAsset: asset("image", value.src), alt: value.alt, credit: value.credit };
  if (isVideo(value)) {
    return {
      _type: "videoRef",
      sources: value.sources.map((s, i) => ({ _key: `k${i}`, _type: "videoSource", type: s.type, file: { _type: "file", _sanityAsset: asset("file", s.src) } })),
      poster: convert(value.poster, "poster"),
      label: value.label,
      credit: value.credit,
    };
  }
  const out = {};
  for (const [k, v] of Object.entries(value)) if (v !== undefined) out[k] = convert(v, k);
  const type = key === "seo" ? "seo" : key === "callout" ? "titledText" : isLink(value) ? "link" : isCta(value) ? "ctaBlock" : undefined;
  return type && !out._type ? { _type: type, ...out } : out;
}

const slug = (current) => ({ _type: "slug", current });
const { homePage } = seed;

const docs = [
  { _id: "siteSettings", _type: "siteSettings", ...seed.siteSettings },
  // Sanity has no nested arrays: each marquee row becomes an object with an items array.
  { _id: "homePage", _type: "homePage", ...homePage, ecosystem: { ...homePage.ecosystem, rows: homePage.ecosystem.rows.map((items) => ({ items })) } },
  { _id: "servicesPage", _type: "servicesPage", ...seed.servicesPage },
  { _id: "worksPage", _type: "worksPage", ...seed.worksPage },
  { _id: "aboutPage", _type: "aboutPage", ...seed.aboutPage },
  { _id: "contactPage", _type: "contactPage", ...seed.contactPage },
  ...seed.services.map((s) => ({ _id: `service-${s.slug}`, _type: "service", ...s, slug: slug(s.slug) })),
  ...seed.processPhases.map((p) => ({ _id: `process-${p.index}`, _type: "processPhase", ...p })),
  ...seed.faqs.map((f, i) => ({ _id: `faq-${i + 1}`, _type: "faq", ...f, order: (i + 1) * 10 })),
  ...seed.works.map((w, i) => ({ _id: `work-${w.slug}`, _type: "work", ...w, slug: slug(w.slug), order: (i + 1) * 10 })),
  ...seed.legalPages.map((l) => ({ _id: `legal-${l.slug}`, _type: "legalPage", ...l, slug: slug(l.slug) })),
].map((doc) => ({ ...convert(doc), language: "en" }));

// Self-check before anything is imported.
const ids = docs.map((d) => d._id);
assert.equal(new Set(ids).size, ids.length, "Duplicate _id in seed");
assert.equal(docs.length, 6 + seed.services.length + seed.processPhases.length + seed.faqs.length + seed.works.length + seed.legalPages.length);
for (const d of docs) assert.match(d._type, /^[a-zA-Z]+$/, `Bad _type on ${d._id}`);
assert.ok(seed.works.every((w) => w.status !== "client"), "Seeded works must be concept, sample or Orbact build");
assert.ok(seed.legalPages.every((l) => l.approved === false), "Seeded legal pages must be unapproved drafts");
const json = JSON.stringify(docs);
assert.ok(!json.includes('"_type":"undefined"') && !/"_key":"k\d+","_key"/.test(json));

const out = join(root, "studio/seed/production.ndjson");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, `${docs.map((d) => JSON.stringify(d)).join("\n")}\n`);
console.log(`Wrote ${docs.length} documents to studio/seed/production.ndjson`);

// Orbact builds only, for `sanity dataset import … --missing` into a dataset that already has content.
const builds = docs.filter((d) => d._type === "work" && d.status === "build");
writeFileSync(join(root, "studio/seed/orbact-builds.ndjson"), `${builds.map((d) => JSON.stringify(d)).join("\n")}\n`);
console.log(`Wrote ${builds.length} documents to studio/seed/orbact-builds.ndjson`);
