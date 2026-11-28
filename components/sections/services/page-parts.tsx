import type { CSSProperties } from "react";
import { RING_PATH } from "@/components/site/logo";
import { Button } from "@/components/ui/button";
import { FaqList } from "@/components/ui/faq-list";
import type { Faq, Link } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import "./inner.css";

/** Parts shared by the inner pages (Services, Works, About, Contact). */

/** Lead paragraph whose words rise in once on load (CSS only, so it is safe above the fold). */
export function HeroWords({ text, className }: { text: string; className?: string }) {
  const words = text.trim().split(/\s+/);
  return (
    <p className={cn("hero-words", className)}>
      {words.map((w, i) => (
        <span key={i}>
          <span data-hw="" style={{ "--i": Math.min(i, 24) } as CSSProperties}>
            {w}
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </p>
  );
}

/** Closing CTA on the hero gradient (DESIGN.md: "Let's build intelligent things" card). */
export function CtaPanel({ cta, id }: { cta: { title: string; body: string; primary: Link; secondary: Link }; id?: string }) {
  const headingId = id ?? "cta-title";
  return (
    <section aria-labelledby={headingId} className="container-site section-y">
      <div className="relative isolate overflow-hidden rounded-panel bg-paper-sunk px-6 py-20 text-center md:px-12 md:py-28">
        <div aria-hidden className="absolute inset-0 -z-10 bg-(image:--grad-hero) opacity-80 blur-[60px]" />
        <svg
          aria-hidden="true"
          viewBox="0 0 200 200"
          className="pointer-events-none absolute top-1/2 left-1/2 -z-10 w-[140%] max-w-[880px] -translate-1/2 text-surface/50 md:w-[80%]"
        >
          <path d={RING_PATH} fill="currentColor" />
        </svg>
        <div className="mx-auto flex max-w-[44rem] flex-col items-center gap-6">
          <h2 id={headingId} className="display-face text-display">
            {cta.title}
          </h2>
          <p className="text-lead max-w-[46ch] text-graphite">{cta.body}</p>
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            <Button href={cta.primary.href} magnetic arrow>
              {cta.primary.label}
            </Button>
            <Button href={cta.secondary.href} variant="secondary">
              {cta.secondary.label}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

// `tag` stays in the props for the CMS shape; eyebrow labels are not rendered (craft floor).
export function FaqSection({ title, items, id = "faq" }: { tag?: string; title: string; items: Faq[]; id?: string }) {
  if (!items.length) return null;
  return (
    <section aria-labelledby={`${id}-title`} className="container-site section-y">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-6">
        <div className="flex flex-col items-start gap-5 lg:col-span-4">
          <h2 id={`${id}-title`} className="face-h2 text-h2">
            {title}
          </h2>
        </div>
        <FaqList items={items} className="lg:col-span-8" />
      </div>
    </section>
  );
}
