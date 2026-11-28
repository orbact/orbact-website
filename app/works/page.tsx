import type { Metadata } from "next";
import { pageMetadata } from "@/components/sections/services/metadata";
import { WorkCard } from "@/components/sections/works/work-card";
import { ALL, facetSlug as slug, matchesFilters } from "@/components/sections/works/filters";
import { WorksBrowser } from "@/components/sections/works/works-browser";
import { PageField } from "@/components/motion/circuit-field";
import { SectionHeader } from "@/components/ui/section-header";
import { getServices, getWorks, getWorksPage } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getWorksPage();
  return pageMetadata(page.seo, "/works");
}

export default async function WorksPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [page, works, services, sp] = await Promise.all([getWorksPage(), getWorks(), getServices(), searchParams]);

  const serviceOptions = [...services].sort((a, b) => a.order - b.order).map((s) => ({ value: s.slug, label: s.shortTitle }));
  const industryOptions = [...new Set(works.map((w) => w.industry))].map((name) => ({ value: slug(name), label: name }));
  const serviceLabels = Object.fromEntries(services.map((s) => [s.slug, s.shortTitle]));
  // Unknown or repeated params fall back to "all", so a stale link still shows the full list.
  const pick = (v: string | string[] | undefined, allowed: { value: string }[]) =>
    typeof v === "string" && allowed.some((o) => o.value === v) ? v : ALL;

  const initial = { service: pick(sp.service, serviceOptions), industry: pick(sp.industry, industryOptions) };
  // The first row of the initially filtered grid sits above the fold: no on-view reveal there.
  const firstRow = works
    .filter((w) => matchesFilters({ services: w.services, industry: slug(w.industry) }, initial))
    .slice(0, 2)
    .map((w) => w.slug);

  return (
    <section aria-labelledby="works-title" className="container-site relative isolate pt-32 pb-(--section-y) md:pt-44">
      <PageField />
      <SectionHeader as="h1" tag={page.hero.tag} title={<span id="works-title">{page.hero.title}</span>} intro={page.hero.lead} />
      <div className="mt-12 md:mt-16">
        <WorksBrowser
          services={serviceOptions}
          industries={industryOptions}
          initial={initial}
          items={works.map((w) => ({
            slug: w.slug,
            services: w.services,
            industry: slug(w.industry),
            card: <WorkCard work={w} serviceLabels={serviceLabels} aboveFold={firstRow.includes(w.slug)} />,
          }))}
        />
      </div>
    </section>
  );
}
