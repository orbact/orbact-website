import { ArrowUpRight, Mail } from "lucide-react";
import { PageField } from "@/components/motion/circuit-field";
import type { ReactNode } from "react";
import { RING_PATH } from "@/components/site/logo";
import type { ContactPage, SiteSettings } from "@/lib/content/types";
import { ui } from "@/lib/i18n";
import { HeroTitle } from "../services/page-parts";
import { pagesUi } from "../services/strings";
import { BriefTerminal } from "./brief-terminal";

const t = pagesUi.contact;
const PANEL_ID = "contact-panel";

/**
 * Operate mode (DESIGN.md Contact): calm and task-first. The form follows the intro in the DOM, so on phones
 * and for keyboard users it comes before the details; on desktop it holds the right column.
 */
export function ContactLayout({ page, site, form }: { page: ContactPage; site: SiteSettings; form: ReactNode }) {
  return (
    <section aria-labelledby="contact-title" className="container-site relative isolate pt-32 pb-(--section-y) md:pt-44">
      <PageField />
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-x-6 lg:gap-y-16">
        <div className="flex flex-col items-start gap-6 lg:col-span-5">
          <HeroTitle id="contact-title" text={page.hero.title} />
          <p className="text-lead max-w-[46ch] text-graphite">{page.hero.lead}</p>
        </div>

        {/* The form in a black instrument frame, like the console's white supervisor panel. No data-surface here:
            the white card inside keeps its light controls. */}
        <div id={PANEL_ID} className="rounded-panel bg-ink p-2 shadow-3 sm:p-3 lg:col-span-7 lg:row-span-2 lg:self-start">
          <p className="flex items-center gap-2 px-3 pt-1.5 pb-3 text-caption font-[560] text-paper sm:px-4">
            <svg viewBox="0 0 192 192" aria-hidden className="size-4 fill-accent">
              <path d={RING_PATH} />
            </svg>
            {t.frame}
          </p>
          <div className="rounded-card bg-surface p-6 max-md:p-4 md:p-10">{form}</div>
        </div>

        <div className="flex flex-col gap-12 lg:col-span-5">
          <BriefTerminal panelId={PANEL_ID} />
          <section aria-labelledby="next-title" className="flex flex-col gap-5">
            <h2 id="next-title" className="text-small font-[560] text-graphite">
              {t.nextSteps}
            </h2>
            <ol className="flex flex-col">
              {page.nextSteps.map((s, i) => (
                <li key={s.title} className="grid grid-cols-[2.5rem_1fr] gap-x-2 border-t border-line py-5">
                  <span className="font-mono text-caption text-graphite tabular">{String(i + 1).padStart(2, "0")}</span>
                  <span className="flex flex-col gap-1">
                    <span className="face-h3 text-lead">{s.title}</span>
                    <span className="text-small text-graphite">{s.body}</span>
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <div className="flex flex-col gap-4">
            <h2 className="text-small font-[560] text-graphite">{t.email}</h2>
            <a
              href={`mailto:${site.contactEmail}`}
              className="group inline-flex items-center gap-3 self-start rounded-pill bg-surface py-2 pr-5 pl-2 text-body font-[560] shadow-1 transition-transform duration-(--dur-hover) ease-out hover:-translate-y-px"
            >
              <span aria-hidden className="grid size-9 place-items-center rounded-full bg-ink text-paper">
                <Mail className="size-4" strokeWidth={1.75} />
              </span>
              {site.contactEmail}
            </a>
            {page.responseNote && <p className="text-small text-graphite">{page.responseNote}</p>}
          </div>

          <div className="flex flex-col gap-4">
            <h2 className="text-small font-[560] text-graphite">{t.socials}</h2>
            <ul className="flex flex-wrap gap-2">
              {site.socials.map((s) => (
                <li key={s.platform}>
                  <a
                    href={s.url}
                    rel="me noopener"
                    className="press group inline-flex h-11 items-center gap-1.5 rounded-pill bg-surface px-4 text-small font-[560] shadow-1 transition-transform duration-(--dur-hover) ease-out hover:-translate-y-px"
                  >
                    {ui.social[s.platform]}
                    <ArrowUpRight
                      aria-hidden
                      className="size-3.5 text-graphite transition-transform duration-(--dur-hover) ease-out group-hover:translate-x-px group-hover:-translate-y-px"
                      strokeWidth={1.75}
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
