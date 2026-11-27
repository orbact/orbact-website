import type { LegalPage } from "../types";

// Drafts written from the site's actual data flows. approved:false = "Draft — needs legal review" banner + noindex.
export const legalPages: LegalPage[] = [
  {
    slug: "privacy",
    title: "Privacy policy",
    updatedAt: "2026-11-27",
    approved: false,
    sections: [
      {
        heading: "Who we are",
        body: [
          "This website is run by Orbact, a founder-led AI and robotics engineering company. Orbact decides how the personal data described here is used.",
          "For any privacy question or request, email contact.orbact@gmail.com.",
        ],
      },
      {
        heading: "What we collect",
        body: [
          "Contact form: your name, email address, company (optional), the service you're interested in and your message.",
          "Discovery call requests: the same details, plus the days that suit you and your timezone.",
          "Newsletter: your email address and the dates you subscribed, confirmed and (if you do) unsubscribed. We use double opt-in: you are only added after you click the confirmation link we email you.",
          "Chat assistant: the messages you send and the replies you receive, linked to an anonymous session. Please don't share sensitive personal information in the chat.",
          "Security data: to limit abuse we store a salted hash of your IP address, never the raw address, along with request counts.",
          "Analytics: we use cookieless Vercel Web Analytics, which reports aggregate page views without identifying you.",
        ],
      },
      {
        heading: "Why we use it",
        body: [
          "To reply to your enquiry and, if you ask, to arrange a discovery call and prepare a proposal. This is necessary to take steps at your request before a possible contract.",
          "To send the newsletter you signed up for, based on your consent. You can withdraw it at any time.",
          "To answer your questions in the chat assistant and pass important requests to a person, based on our legitimate interest in responding to visitors.",
          "To keep the site secure and prevent spam and abuse, based on our legitimate interest in protecting the service.",
        ],
      },
      {
        heading: "Service providers we use",
        body: [
          "Vercel: hosts the website and provides cookieless Vercel Web Analytics.",
          "Supabase: stores enquiries, newsletter subscriptions and chat history in a database in the EU (Frankfurt).",
          "Google Gemini API: generates the chat assistant's replies and the text embeddings used to search our own content. Your chat messages are sent to Google for this processing.",
          "n8n: runs our internal automations, such as enquiry notifications. It is operated by Orbact.",
          "Gmail (Google): sends and receives our email, including replies to your enquiry and newsletter confirmation.",
          "Cloudflare Turnstile: checks that form and chat submissions come from a person, not a bot.",
          "Some of these providers may process data outside the European Economic Area. Where they do, we rely on the safeguards they offer, such as Standard Contractual Clauses.",
        ],
      },
      {
        heading: "Cookies",
        body: [
          "We only use cookies that are strictly necessary for the site to work: a session cookie for the chat assistant and, for content editors only, a preview cookie. We don't use advertising or tracking cookies, so there is no cookie banner.",
        ],
      },
      {
        heading: "How long we keep it",
        body: [
          "Contact form submissions, discovery call requests and leads: 24 months.",
          "Chat messages: 90 days.",
          "System logs: 90 days. Logs never contain your name, email or message.",
          "Newsletter: until you unsubscribe. Unsubscribed email addresses are deleted after 30 days.",
        ],
      },
      {
        heading: "Your rights",
        body: [
          "Under the GDPR and similar laws you can ask to access, correct or delete your personal data, to restrict or object to how we use it, and to receive a copy of it in a portable format. Where we rely on consent, you can withdraw it at any time.",
          "You also have the right to complain to your local data protection authority.",
        ],
      },
      {
        heading: "How to delete your data",
        body: [
          "Email contact.orbact@gmail.com with the subject \"Data request\" and tell us what you would like us to do. We will reply from the same address and may ask you to confirm the request comes from you.",
          "To leave the newsletter, use the one-click unsubscribe link in any newsletter email.",
        ],
      },
      {
        heading: "Children",
        body: ["This website is not intended for children under 16, and we don't knowingly collect their data."],
      },
      {
        heading: "Changes to this policy",
        body: ["If we change how we handle personal data, we will update this page and the date at the top."],
      },
      {
        heading: "Contact",
        body: ["Questions about this policy: contact.orbact@gmail.com."],
      },
    ],
  },
  {
    slug: "terms",
    title: "Terms of use",
    updatedAt: "2026-11-27",
    approved: false,
    sections: [
      {
        heading: "About these terms",
        body: [
          "These terms apply to your use of the Orbact website. By using the site you agree to them. If you don't agree, please don't use the site.",
        ],
      },
      {
        heading: "Using the site",
        body: [
          "Use the site lawfully. Don't try to disrupt it, probe or bypass its security, scrape it at scale, or misuse the contact forms or the chat assistant, for example by sending spam or attempting to manipulate the assistant.",
        ],
      },
      {
        heading: "The chat assistant",
        body: [
          "The chat assistant is an AI. Its answers are generated automatically and can be incomplete or wrong, so please don't rely on them as professional advice.",
          "The assistant can't make commitments on pricing, timelines or results. Anything important is confirmed by a person.",
        ],
      },
      {
        heading: "Content and ownership",
        body: [
          "The text, design and visuals on this site belong to Orbact unless stated otherwise. Credits for third-party images are listed with them.",
          "Projects marked Concept or Sample are illustrative builds, not delivered client work.",
          "Tool and product names are the property of their owners and are listed as tools we work with. No partnership or endorsement is implied.",
        ],
      },
      {
        heading: "Enquiries and project work",
        body: [
          "Sending an enquiry or requesting a discovery call doesn't create a contract. Any project is governed by a separate written agreement that sets out its scope, deliverables and acceptance criteria.",
        ],
      },
      {
        heading: "No warranties",
        body: [
          "We work to keep the site accurate and available, but it is provided as is, without warranties of any kind, to the extent the law allows.",
        ],
      },
      {
        heading: "Limitation of liability",
        body: [
          "To the extent the law allows, Orbact is not liable for indirect or consequential losses arising from your use of the site. Nothing in these terms limits liability that cannot be limited by law.",
        ],
      },
      {
        heading: "Links to other sites",
        body: ["Links to third-party sites are provided for convenience. We aren't responsible for their content or practices."],
      },
      {
        heading: "Changes and governing law",
        body: [
          "We may update these terms and will change the date at the top when we do.",
          "The governing law and jurisdiction will be set out here once these terms complete legal review.",
        ],
      },
      {
        heading: "Contact",
        body: ["Questions about these terms: contact.orbact@gmail.com."],
      },
    ],
  },
];
