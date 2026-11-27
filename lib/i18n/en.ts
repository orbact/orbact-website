/** UI strings (not marketing copy, which lives in the CMS). */
export const en = {
  skipToContent: "Skip to content",
  nav: {
    label: "Main",
    home: "Orbact home",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    menuTitle: "Menu",
  },
  palette: {
    open: "Open command palette",
    hint: "Search the site",
  },
  footer: {
    newsletterTitle: "Notes from the lab",
    newsletterBody: "Occasional updates on what we build and how. No spam.",
    columnsLabel: "Footer",
    contact: "Contact",
    social: "Follow",
    backToTop: "Back to top",
    rights: "All rights reserved.",
  },
  newsletter: {
    label: "Email address",
    placeholder: "you@company.com",
    submit: "Subscribe",
    submitting: "Subscribing",
    note: "We send a confirmation email first. Unsubscribe at any time.",
    success: "Check your inbox to confirm.",
    invalid: "Enter a valid email address.",
    rateLimited: "Too many attempts. Please wait a minute and try again.",
    error: "Something went wrong. Please try again, or email us directly.",
    honeypot: "Company website",
  },
  motion: {
    label: "Reduce motion",
    forced: "Your device settings already reduce motion.",
  },
  video: {
    pause: "Pause video",
    play: "Play video",
  },
  badge: {
    concept: "Concept",
    sample: "Sample",
    client: "Client",
  },
  social: {
    linkedin: "LinkedIn",
    github: "GitHub",
    instagram: "Instagram",
    facebook: "Facebook",
    x: "X",
  },
} as const;

export type Dictionary = typeof en;
