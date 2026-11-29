import { Fragment, type CSSProperties } from "react";
import { FaqList } from "@/components/ui/faq-list";
import type { Faq } from "@/lib/content/types";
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

/**
 * Page H1 in the home hero's grammar: words resolve from blur in reading order and an orange bar wipes in behind the
 * last word (shell.css). CSS-only, so the title is complete before hydration and under reduced motion.
 */
export function HeroTitle({ text, id, className }: { text: string; id: string; className?: string }) {
  const words = text.trim().split(/\s+/);
  const last = words.length - 1;
  return (
    <h1 id={id} className={cn("display-face text-display", className)}>
      {words.map((w, i) => (
        <Fragment key={i}>
          {i === last ? (
            <span className="hero-mark" style={{ "--i": i } as CSSProperties}>
              <span className="blur-in" style={{ "--i": i } as CSSProperties}>
                {w}
              </span>
            </span>
          ) : (
            <span className="blur-in" style={{ "--i": i } as CSSProperties}>
              {w}
            </span>
          )}
          {i < last ? " " : null}
        </Fragment>
      ))}
    </h1>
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
