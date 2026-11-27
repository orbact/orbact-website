import type { StructureResolver } from "sanity/structure";

// Fixed documents: one per page (id = type name) and one per legal page. scripts/sanity-seed.mjs uses the same ids.
const fixed = (S: Parameters<StructureResolver>[0], title: string, type: string, id = type) =>
  S.listItem().title(title).id(id).child(S.document().schemaType(type).documentId(id).title(title));

const group = (S: Parameters<StructureResolver>[0], title: string, items: ReturnType<typeof fixed>[]) =>
  S.listItem().title(title).child(S.list().title(title).items(items));

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Content")
    .items([
      group(S, "Pages", [
        fixed(S, "Home", "homePage"),
        fixed(S, "Services page", "servicesPage"),
        fixed(S, "Works page", "worksPage"),
        fixed(S, "About", "aboutPage"),
        fixed(S, "Contact", "contactPage"),
      ]),
      S.documentTypeListItem("service").title("Services"),
      S.documentTypeListItem("work").title("Works"),
      S.documentTypeListItem("faq").title("FAQ"),
      group(S, "Company", [fixed(S, "Site settings", "siteSettings"), S.documentTypeListItem("processPhase").title("Process phases")]),
      group(S, "Legal", [fixed(S, "Privacy policy", "legalPage", "legal-privacy"), fixed(S, "Terms of use", "legalPage", "legal-terms")]),
      S.divider(),
      S.documentTypeListItem("kbDocument").title("Chatbot knowledge"),
    ]);
