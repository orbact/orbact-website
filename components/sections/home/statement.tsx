import { Fragment, type CSSProperties } from "react";
import { Bot, BrainCircuit } from "lucide-react";
import type { HomePage } from "@/lib/content/types";

/**
 * Big statement: centred, words pre-split on the server and scrubbed from half strength to full by a CSS
 * scroll-driven view timeline (home.css), so it ships no JS. Two decorative icon chips sit inline in the sentence
 * (after the first word, before the last), like the reference's inline glyphs. Reduced motion shows full strength.
 */
export function Statement({ copy, id }: { copy: HomePage["statement"]; id: string }) {
  const words = copy.quote.trim().split(/\s+/);
  const last = words.length - 1;
  return (
    <section id={id} tabIndex={-1} className="section-y focus:outline-none">
      <div className="container-site flex flex-col items-center gap-10 text-center md:gap-12">
        <h2 className="scroll-words display-face text-display max-w-[20ch]" style={{ "--n": words.length } as CSSProperties}>
          {words.map((w, i) => (
            <Fragment key={i}>
              {i === last && last > 1 && (
                <>
                  <span aria-hidden className="statement-chip">
                    <BrainCircuit />
                  </span>{" "}
                </>
              )}
              <span style={{ "--i": i } as CSSProperties}>{w}</span>
              {i === 0 && (
                <>
                  {" "}
                  <span aria-hidden className="statement-chip" data-tone="accent">
                    <Bot />
                  </span>
                </>
              )}
              {i < last ? " " : null}
            </Fragment>
          ))}
        </h2>
        <p className="text-lead max-w-[52ch] text-graphite">{copy.body}</p>
      </div>
    </section>
  );
}
