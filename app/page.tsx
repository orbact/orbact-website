import type { Metadata } from "next";
import { Ecosystem, HomeCta, HomeFaq, Models } from "@/components/sections/home/closing";
import { Hero } from "@/components/sections/home/hero";
import { Robotics } from "@/components/sections/home/robotics";
import { Process } from "@/components/sections/home/process";
import { ServicesBento } from "@/components/sections/home/services-bento";
import { Statement } from "@/components/sections/home/statement";
import { Works } from "@/components/sections/home/works";
import { getFaqs, getHomePage, getProcessPhases, getServices, getWorks } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import "@/components/sections/home/home.css";

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getHomePage();
  // The home page's own search title (CMS: Home page > SEO), used as-is; the site title is the fallback.
  return buildMetadata({ absoluteTitle: seo.title, description: seo.description, path: "/" });
}

export default async function Home() {
  const [home, services, phases, works, faqs] = await Promise.all([
    getHomePage(),
    getServices(),
    getProcessPhases(),
    getWorks(),
    getFaqs("home"),
  ]);

  return (
    <>
      <Hero hero={home.hero} />
      <Statement copy={home.statement} id="intro" />
      <ServicesBento copy={home.services} services={services} />
      <Robotics copy={home.robotics} />
      <Process copy={home.process} phases={phases} />
      <Works copy={home.works} works={works.slice(0, 3)} services={services} />
      <Ecosystem copy={home.ecosystem} logos />
      <Models copy={home.models} />
      <HomeFaq copy={home.faq} faqs={faqs} />
      <HomeCta copy={home.cta} />
    </>
  );
}
