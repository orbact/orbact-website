import { RING_PATH } from "@/components/site/logo";
import { Button } from "@/components/ui/button";
import { Counter } from "@/components/ui/counter";
import { FaqList } from "@/components/ui/faq-list";
import { Marquee } from "@/components/ui/marquee";
import { SectionHeader } from "@/components/ui/section-header";
import type { Faq, HomePage } from "@/lib/content/types";
import { AskAssistant } from "./ask-assistant";
import { homeUi } from "./strings";

/** Tools we work with (DESIGN.md §5.13): text names only, two rows in opposite directions. */
export function Ecosystem({ copy }: { copy: HomePage["ecosystem"] }) {
  return (
    <section id="ecosystem" className="section-y overflow-hidden">
      <div className="container-site flex flex-col gap-10 md:gap-14">
        <SectionHeader title={copy.title} align="start" />
        <div className="flex flex-col gap-4 md:gap-6">
          {copy.rows.map((row, i) => (
            <Marquee key={row.join()} items={row} reverse={i % 2 === 1} duration={i % 2 ? 52 : 44} />
          ))}
        </div>
        <p className="text-small text-graphite">{copy.caption}</p>
      </div>
    </section>
  );
}

/** By design: the document-backed counters only (DESIGN.md §5.14), set as a spec sheet. */
export function Facts({ copy }: { copy: HomePage["facts"] }) {
  return (
    <section id="by-design" className="section-y mx-3 rounded-panel bg-paper-sunk md:mx-4">
      <div className="container-site grid gap-12 lg:grid-cols-12 lg:gap-6">
        <SectionHeader tag={copy.tag} title={copy.title} align="start" className="lg:col-span-4" />
        <ul className="grid gap-x-6 sm:grid-cols-2 lg:col-span-8">
          {copy.items.map((f) => (
            <li key={f.label} className="grid grid-cols-[auto_1fr] items-start gap-x-6 gap-y-2 border-t border-line py-7 md:py-9">
              <p className="row-span-2 font-mono text-mono-num leading-none font-medium tracking-[-0.02em] text-ink">
                <Counter value={f.value} suffix={f.suffix} />
              </p>
              <p className="text-body font-[560] text-ink">{f.label}</p>
              <p className="max-w-[34ch] text-small text-graphite">{f.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function HomeFaq({ copy, faqs }: { copy: HomePage["faq"]; faqs: Faq[] }) {
  if (!faqs.length) return null;
  return (
    <section id="faq" className="section-y">
      <div className="container-site grid gap-10 lg:grid-cols-12 lg:gap-6">
        <div className="lg:sticky lg:top-[calc(var(--nav-h)+40px)] lg:col-span-4 lg:self-start">
          <SectionHeader title={copy.title} align="start" />
        </div>
        <FaqList items={faqs} className="lg:col-span-7 lg:col-start-6" />
      </div>
    </section>
  );
}

/** Closing CTA (DESIGN.md §7 Home 11): the hero's gradient field on a panel-radius card. */
export function HomeCta({ copy }: { copy: HomePage["cta"] }) {
  return (
    <section aria-label={copy.title} className="px-3 md:px-4">
      <div className="cta-field relative isolate overflow-hidden rounded-panel">
        <svg aria-hidden viewBox="0 0 200 200" className="absolute -right-24 -bottom-40 -z-1 w-[min(720px,120vw)] text-accent/15 md:-right-16">
          <path d={RING_PATH} fill="currentColor" />
        </svg>
        <div className="container-site flex flex-col items-center gap-6 py-24 text-center md:py-32">
          <h2 className="display-face text-display max-w-[16ch]">{copy.title}</h2>
          <p className="text-lead max-w-[46ch] text-graphite">{copy.body}</p>
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            <Button href={copy.primary.href} magnetic arrow>
              {copy.primary.label}
            </Button>
            <Button href={copy.secondary.href} variant="secondary">
              {copy.secondary.label}
            </Button>
          </div>
          <AskAssistant label={homeUi.cta.ask} />
        </div>
      </div>
    </section>
  );
}
