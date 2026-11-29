import type { ReactNode } from "react";
import type { LegalPage } from "@/lib/content/types";
import { MobileMore } from "@/components/ui/mobile-more";
import { defaultLocale, ui } from "@/lib/i18n";

const anchor = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const EMAIL = /([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/;
// "Newsletter: your email address…" → the short label before the colon reads as a lead-in.
const LEAD = /^([^.:]{2,64}):\s/;

const link = "text-accent-ink underline decoration-1 underline-offset-4 hover:decoration-2";

/** Plain CMS strings with email addresses turned into mailto links. */
function withLinks(text: string): ReactNode[] {
  return text.split(EMAIL).map((part, i) =>
    i % 2 ? (
      <a key={i} href={`mailto:${part}`} className={link}>
        {part}
      </a>
    ) : (
      part
    ),
  );
}

function Paragraph({ text }: { text: string }) {
  const lead = LEAD.exec(text);
  return (
    <p>
      {lead && <strong className="font-[600]">{lead[1]}: </strong>}
      {withLinks(lead ? text.slice(lead[0].length) : text)}
    </p>
  );
}

/** Meta description: the opening paragraph, cut at a word boundary. */
export function legalDescription(page: LegalPage): string {
  const first = page.sections[0]?.body[0] ?? page.title;
  return first.length <= 160 ? first : `${first.slice(0, 157).replace(/\s+\S*$/, "")}…`;
}

/**
 * Legal pages in Read mode (DESIGN.md): one 68ch column, a sticky table of contents from 1024px, the
 * last-updated date, and a draft banner while the CMS document is not approved (the route also sets noindex).
 */
export function LegalDocument({ page }: { page: LegalPage }) {
  const sections = page.sections.map((s) => ({ ...s, id: anchor(s.heading) }));
  const updated = new Intl.DateTimeFormat(defaultLocale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(page.updatedAt));

  return (
    <article className="container-site grid pt-32 pb-8 md:pt-40 lg:grid-cols-12 lg:gap-6">
      <nav aria-label={ui.legal.toc} className="hidden lg:col-span-3 lg:block">
        <div className="sticky top-28 flex flex-col gap-4">
          <p className="text-caption font-[560] text-graphite">{ui.legal.toc}</p>
          <ol className="flex flex-col border-l border-line">
            {sections.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="-ml-px block border-l border-transparent py-1.5 pl-4 text-small text-graphite transition-colors duration-(--dur-hover) hover:border-ink hover:text-ink"
                >
                  {s.heading}
                </a>
              </li>
            ))}
          </ol>
        </div>
      </nav>

      <div className="flex max-w-[68ch] flex-col lg:col-span-8 lg:col-start-5">
        <header className="flex flex-col gap-4">
          <h1 className="face-h2 text-h2">{page.title}</h1>
          <p className="text-small text-graphite">
            {ui.legal.updated} <time dateTime={page.updatedAt}>{updated}</time>
          </p>
        </header>

        {!page.approved && (
          <div role="note" data-surface="ink" className="mt-10 flex flex-col gap-2 rounded-card-sm bg-ink p-6 text-paper shadow-ink-card md:p-7">
            <p className="flex items-center gap-2.5 text-small font-[600]">
              <span aria-hidden className="size-2 shrink-0 rounded-full bg-accent" />
              {ui.legal.draftTitle}
            </p>
            <p className="text-small text-fog">{ui.legal.draftBody}</p>
          </div>
        )}

        <MobileMore total={sections.length} label={ui.more.sections(sections.length)}>
        <div data-more-list>
        {sections.map((s) => (
          <section key={s.id} aria-labelledby={s.id} className="mt-14 first-of-type:mt-12">
            {/* tabIndex lets in-page links (and Lenis, which focuses tabbable targets) move focus here. */}
            <h2 id={s.id} tabIndex={-1} className="face-h3 text-h3 focus:outline-none">
              {s.heading}
            </h2>
            <div className="mt-4 flex flex-col gap-4 text-body text-ink">
              {s.body.map((para) => (
                <Paragraph key={para} text={para} />
              ))}
            </div>
          </section>
        ))}
        </div>
        </MobileMore>
      </div>
    </article>
  );
}
