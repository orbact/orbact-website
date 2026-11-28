import { LegalDocument, legalDescription } from "@/components/legal/legal-document";
import { getLegalPage } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const page = await getLegalPage("privacy");
  return buildMetadata({ title: page.title, description: legalDescription(page), path: "/privacy", noindex: !page.approved });
}

export default async function PrivacyPage() {
  return <LegalDocument page={await getLegalPage("privacy")} />;
}
