/** Locale config. Only English ships today; moving to app/[locale] is documented in CLAUDE.md (decision 11). */
export const locales = ["en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";
