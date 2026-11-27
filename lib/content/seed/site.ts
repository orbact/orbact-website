import type { SiteSettings } from "../types";

export const siteSettings: SiteSettings = {
  name: "Orbact",
  tagline: "Intelligence. Engineered.",
  description:
    "Orbact is a founder-led engineering company specializing in Robotics, Agentic AI and AI Automation. We build intelligent robots, AI agents and connected workflows that automate repetitive work, link business tools and bring AI into the physical world.",
  contactEmail: "contact.orbact@gmail.com",
  nav: [
    { label: "Services", href: "/services" },
    { label: "Works", href: "/works" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
  primaryCta: { label: "Start a project", href: "/contact" },
  footerColumns: [
    {
      title: "Services",
      links: [
        { label: "Robotics", href: "/services#robotics" },
        { label: "Agentic AI", href: "/services#agentic-ai" },
        { label: "AI Automation", href: "/services#ai-automation" },
        { label: "Custom AI Engineering", href: "/services#custom-ai-engineering" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About", href: "/about" },
        { label: "Works", href: "/works" },
        { label: "Contact", href: "/contact" },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Privacy", href: "/privacy" },
        { label: "Terms", href: "/terms" },
      ],
    },
  ],
  socials: [
    { platform: "linkedin", url: "https://www.linkedin.com/company/orbact" },
    { platform: "github", url: "https://github.com/orbact" },
    { platform: "instagram", url: "https://www.instagram.com/orbactai" },
    { platform: "facebook", url: "https://www.facebook.com/orbactai" },
    { platform: "x", url: "https://x.com/orbactai" },
  ],
  founder: { name: "Saad Toor", role: "Founder & Engineer" },
  seo: {
    title: "Orbact — Intelligence. Engineered.",
    description:
      "Robotics, Agentic AI and AI Automation, engineered as one system with people in charge of the decisions that matter.",
  },
};
