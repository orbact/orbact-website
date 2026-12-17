import type { Metadata } from "next";
import { AgentDemo } from "@/components/sections/services/agent-demo";
import { ConnectSection } from "@/components/sections/services/connect-section";
import { pageMetadata } from "@/components/sections/services/metadata";
import { Ecosystem, HomeCta } from "@/components/sections/home/closing";
import { Process } from "@/components/sections/home/process";
import { FaqSection } from "@/components/sections/services/page-parts";
import { ServiceSection } from "@/components/sections/services/service-section";
import { ServiceSubnav } from "@/components/sections/services/service-subnav";
import { ServicesHero } from "@/components/sections/services/services-hero";
import { pagesUi } from "@/components/sections/services/strings";
import { JsonLd } from "@/components/seo/json-ld";
import { getFaqs, getHomePage, getProcessPhases, getServices, getServicesPage } from "@/lib/content";
import { videos } from "@/lib/content/media";
import { servicesJsonLd } from "@/lib/seo/json-ld";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getServicesPage();
  return pageMetadata(page.seo, "/services");
}

export default async function ServicesPage() {
  const [page, services, phases, faqs, home] = await Promise.all([
    getServicesPage(),
    getServices(),
    getProcessPhases(),
    getFaqs("services"),
    getHomePage(),
  ]);
  const ordered = [...services].sort((a, b) => a.order - b.order);

  return (
    <>
      <JsonLd data={servicesJsonLd(ordered)} />
      <ServicesHero hero={page.hero} fallbackImage={ordered[0]?.image} />

      <div className="mt-12 flex flex-col gap-3 md:mt-16 md:gap-4">
        <ServiceSubnav label={pagesUi.services.subnavLabel} items={ordered.map((s) => ({ id: s.slug, label: s.shortTitle }))} />
        {ordered.map((s, i) => (
          // The flow layer gets the automation loop when the CMS has no video of its own.
          <ServiceSection key={s.slug} service={s} index={i} video={s.video ?? (s.layer === "flow" ? videos.automationLoop : undefined)} />
        ))}
      </div>

      <AgentDemo />
      <ConnectSection connect={page.connect} services={ordered} />
      <Process copy={home.process} phases={phases} />
      <Ecosystem copy={home.ecosystem} logos />
      <FaqSection tag={home.faq.tag} title={home.faq.title} items={faqs} />
      <HomeCta copy={page.cta} />
    </>
  );
}
