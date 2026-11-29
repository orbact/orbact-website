import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/components/sections/services/metadata";
import { HomeCta } from "@/components/sections/home/closing";
import { WorkHeader, WorkHeroMedia, WorkMeta, WorkNeighbours, WorkStory } from "@/components/sections/works/work-detail";
import { JsonLd } from "@/components/seo/json-ld";
import { getHomePage, getServices, getWork, getWorks, getWorksPage } from "@/lib/content";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const work = await getWork((await params).slug);
  if (!work) return {};
  return pageMetadata(
    { title: work.seo?.title ?? work.title, description: work.seo?.description ?? work.summary, ogImage: work.seo?.ogImage ?? work.hero, noindex: work.seo?.noindex },
    `/works/${work.slug}`,
  );
}

export default async function WorkPage({ params }: Props) {
  const { slug } = await params;
  const [works, services, home, worksPage] = await Promise.all([getWorks(), getServices(), getHomePage(), getWorksPage()]);
  const i = works.findIndex((w) => w.slug === slug);
  const work = works[i];
  if (!work) notFound();

  const serviceLabels = Object.fromEntries(services.map((s) => [s.slug, s.shortTitle]));
  // Wraps around, so every case study links on; a single work links nowhere.
  const prev = works.length > 1 ? works[(i - 1 + works.length) % works.length] : undefined;
  const next = works.length > 2 ? works[(i + 1) % works.length] : undefined;

  return (
    <article>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: worksPage.hero.title, path: "/works" },
          { name: work.title, path: `/works/${work.slug}` },
        ])}
      />
      <WorkHeader work={work} />
      <WorkHeroMedia work={work} />
      <WorkMeta work={work} serviceLabels={serviceLabels} />
      <WorkStory work={work} />
      <WorkNeighbours prev={prev} next={next} />
      <HomeCta copy={home.cta} className="pt-14 md:pt-20" />
    </article>
  );
}
