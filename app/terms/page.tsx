import { LegalDocument, legalDescription } from "@/components/legal/legal-document";
import { getLegalPage } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const page = await getLegalPage("terms");
  return buildMetadata({ title: page.title, description: legalDescription(page), path: "/terms", noindex: !page.approved });
}

export default async function TermsPage() {
  return <LegalDocument page={await getLegalPage("terms")} />;
}
