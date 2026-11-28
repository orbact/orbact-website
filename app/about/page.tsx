import type { Metadata } from "next";
import {
  AboutHero,
  Industries,
  MissionVision,
  OperatingModel,
  Philosophy,
  Principles,
  Roadmap,
} from "@/components/sections/about/about-sections";
import { pageMetadata } from "@/components/sections/services/metadata";
import { CtaPanel } from "@/components/sections/services/page-parts";
import { getAboutPage, getSiteSettings } from "@/lib/content";
import { images } from "@/lib/content/media";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getAboutPage();
  return pageMetadata(page.seo, "/about");
}

export default async function AboutPage() {
  const [page, site] = await Promise.all([getAboutPage(), getSiteSettings()]);
  return (
    <>
      <AboutHero hero={page.hero} />
      <MissionVision mission={page.mission} vision={page.vision} />
      <Philosophy philosophy={page.philosophy} backdrop={images.roboticsBackdrop} />
      <OperatingModel model={page.model} agents={page.agents} founder={site.founder} founderImage={images.founder} />
      <Roadmap stages={page.roadmap} />
      <Industries industries={page.industries} />
      <Principles principles={page.principles} />
      <CtaPanel cta={page.cta} />
    </>
  );
}
