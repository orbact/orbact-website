// Local seed: mirrors the Sanity dataset so the site renders before/without the CMS.
// Relative, extensionless imports only and no server-only code: scripts/sanity-seed.mjs imports this from Node.
export { siteSettings } from "./site";
export { homePage, servicesPage, aboutPage, contactPage } from "./pages";
export { services, processPhases } from "./services";
export { faqs } from "./faqs";
export { works, worksPage } from "./works";
export { legalPages } from "./legal";
export { companyProfile } from "./company-profile";
