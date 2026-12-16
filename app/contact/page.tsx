import type { Metadata } from "next";
import { ContactForm } from "@/components/forms/contact-form";
import { ContactLayout } from "@/components/sections/contact/contact-sections";
import { pageMetadata } from "@/components/sections/services/metadata";
import { FaqSection } from "@/components/sections/services/page-parts";
import { serverEnv } from "@/lib/env";
import { getContactPage, getFaqs, getHomePage, getServices, getSiteSettings } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getContactPage();
  return pageMetadata(page.seo, "/contact");
}

export default async function ContactPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [page, site, services, faqs, home, sp] = await Promise.all([
    getContactPage(),
    getSiteSettings(),
    getServices(),
    getFaqs("contact"),
    getHomePage(),
    searchParams,
  ]);

  return (
    <>
      <ContactLayout
        page={page}
        site={site}
        form={
          <ContactForm
            defaultType={sp.type === "discovery" ? "discovery" : "message"}
            services={Object.fromEntries(services.map((s) => [s.slug, s.title]))}
            contactEmail={site.contactEmail}
            nextSteps={page.nextSteps.map((s) => s.title)}
            bookingUrl={serverEnv().BOOKING_URL}
          />
        }
      />
      <FaqSection tag={home.faq.tag} title={home.faq.title} items={faqs} />
    </>
  );
}
