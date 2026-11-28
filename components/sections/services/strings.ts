/**
 * UI strings for the inner pages (Services, Works, About, Contact). Not marketing copy, which lives in the CMS.
 * shortcut: kept here because lib/i18n is owned by another agent; merge into lib/i18n/en.ts as `pages` and import from there.
 */
export const pagesUi = {
  common: {
    faqTag: "FAQ",
    processLink: "See the full process",
  },
  services: {
    subnavLabel: "Services on this page",
    capabilities: "Capabilities",
    tools: "Tools we work with",
    outcomes: "Outcomes",
    resultsNote: "Results are measured per project.",
    checkpoint: "Human checkpoint",
    layers: { flow: "Moves information", reasoning: "Reasons and decides", physical: "Acts in the world", foundation: "Foundation" },
    diagramLabel: "Diagram: AI Automation feeds Agentic AI, a human checkpoint sits between Agentic AI and Robotics, and Custom AI Engineering runs underneath all three.",
  },
  works: {
    filtersLabel: "Filter work",
    service: "Service",
    industry: "Industry",
    deliverables: "Deliverables",
    stack: "Stack",
    all: "All",
    results: (n: number, total: number) => (n === total ? `Showing all ${total} works` : `Showing ${n} of ${total} works`),
    emptyTitle: "Nothing matches these filters yet.",
    emptyBody: "Try another service or industry, or tell us what you'd like built.",
    clear: "Clear filters",
    view: "View work",
    banner: {
      concept: "Concept build: an illustrative example of how we'd approach this, not a delivered client project.",
      sample: "Sample build: a demonstration system, not a delivered client project.",
    },
    back: "All work",
    sections: {
      challenge: "Challenge",
      approach: "Approach",
      system: "System",
      checkpoints: "Human checkpoints",
      outcome: "Outcome",
      gallery: "Gallery",
    },
    systemLabel: "System outline, from input to logged result",
    previous: "Previous",
    next: "Next",
    more: "More work",
  },
  about: {
    mission: "Mission",
    vision: "Vision",
    philosophy: "Philosophy",
    founder: "Founder",
    agents: "Internal agents",
    agentsCaption: "Every agent works under the founder's supervision.",
    agentStatus: { assisting: "Assisting", "in-development": "In development" },
    roadmap: "Roadmap",
    stage: (n: number) => `Stage ${n}`,
    now: "Now",
    industries: "Who we serve",
    principles: "Why Orbact",
  },
  contact: {
    email: "Email us directly",
    socials: "Follow Orbact",
    nextSteps: "What happens next",
  },
} as const;
