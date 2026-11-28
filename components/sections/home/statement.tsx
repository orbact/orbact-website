import { Fragment, type CSSProperties } from "react";
import type { HomePage } from "@/lib/content/types";

/**
 * Big statement (DESIGN.md §7 Home 3): words pre-split on the server, scrubbed 0.16 → 1 by a CSS scroll-driven
 * view timeline (home.css), so this section ships no JS and never pulls GSAP into the first load. Browsers without
 * scroll timelines, and reduced motion, show the sentence at full strength.
 */
export function Statement({ copy, id }: { copy: HomePage["statement"]; id: string }) {
  const words = copy.quote.trim().split(/\s+/);
  return (
    <section id={id} tabIndex={-1} className="section-y focus:outline-none">
      <div className="container-site grid gap-10 md:gap-14 lg:grid-cols-12 lg:gap-6">
        <h2 className="scroll-words display-face text-display lg:col-span-11" style={{ "--n": words.length } as CSSProperties}>
          {words.map((w, i) => (
            <Fragment key={i}>
              <span style={{ "--i": i } as CSSProperties}>{w}</span>
              {i < words.length - 1 ? " " : null}
            </Fragment>
          ))}
        </h2>
        <p className="text-lead max-w-[52ch] text-graphite lg:col-span-7 lg:col-start-6">{copy.body}</p>
      </div>
    </section>
  );
}
