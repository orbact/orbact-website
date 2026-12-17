import type { Metadata } from "next";
import { pageMetadata } from "@/components/sections/services/metadata";
import { WorkCard } from "@/components/sections/works/work-card";
import { ALL, industryGroup, industryGroupsFor, matchesFilters } from "@/components/sections/works/filters";
import { pagesUi } from "@/components/sections/services/strings";
import { WorksBrowser } from "@/components/sections/works/works-browser";
import { PageField } from "@/components/motion/circuit-field";
import { HomeCta, Models } from "@/components/sections/home/closing";
import { HeroTitle, HeroWords } from "@/components/sections/services/page-parts";
import { getHomePage, getServices, getWorks, getWorksPage } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getWorksPage();
  return pageMetadata(page.seo, "/works");
}

export default async function WorksPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [page, works, services, home, sp] = await Promise.all([getWorksPage(), getWorks(), getServices(), getHomePage(), searchParams]);

  const serviceOptions = [...services].sort((a, b) => a.order - b.order).map((s) => ({ value: s.slug, label: s.shortTitle }));
  // Grouped (Robotics and hardware, Local businesses and clinics, ...): one chip per industry gave 23 chips.
  const industryOptions = industryGroupsFor(works.map((w) => w.industry)).map((g) => ({
    value: g,
    label: pagesUi.works.industryGroups[g],
  }));
  const serviceLabels = Object.fromEntries(services.map((s) => [s.slug, s.shortTitle]));
  // Unknown or repeated params fall back to "all", so a stale link still shows the full list.
  const pick = (v: string | string[] | undefined, allowed: { value: string }[]) =>
    typeof v === "string" && allowed.some((o) => o.value === v) ? v : ALL;

  const initial = { service: pick(sp.service, serviceOptions), industry: pick(sp.industry, industryOptions) };
  // The first row of the initially filtered grid sits above the fold: no on-view reveal there.
  const firstRow = works
    .filter((w) => matchesFilters({ services: w.services, industry: industryGroup(w.industry) }, initial))
    .slice(0, 2)
    .map((w) => w.slug);

  return (
    <>
      <section aria-labelledby="works-title" className="container-site relative isolate pt-32 pb-(--section-y) md:pt-44">
        <PageField />
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-6">
          <HeroTitle id="works-title" text={page.hero.title} className="lg:col-span-7" />
          <HeroWords text={page.hero.lead} className="text-lead max-w-[46ch] text-graphite lg:col-span-5 lg:pb-2" />
        </div>
        <div className="mt-12 md:mt-16">
          <WorksBrowser
            services={serviceOptions}
            industries={industryOptions}
            initial={initial}
            items={works.map((w) => ({
              slug: w.slug,
              services: w.services,
              industry: industryGroup(w.industry),
              card: <WorkCard work={w} serviceLabels={serviceLabels} aboveFold={firstRow.includes(w.slug)} />,
            }))}
          />
        </div>
      </section>
      <Models copy={home.models} />
      <HomeCta copy={home.cta} />
    </>
  );
}
