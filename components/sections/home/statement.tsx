import { Fragment, type CSSProperties } from "react";
import { Bot, BrainCircuit } from "lucide-react";
import { images } from "@/lib/content/media";
import type { HomePage } from "@/lib/content/types";
import { DeckShuffle } from "./deck-shuffle";
import { Img } from "./img";
import { homeUi } from "./strings";
import "./home-polish.css";

// The reference's card deck: code, then hardware the rest of the page does not show (bench work, the lab).
const PHOTOS = [images.serviceEngineering, images.aboutLab];

/**
 * Big statement: centred, words pre-split on the server and scrubbed from half strength to full by a CSS
 * scroll-driven view timeline (home.css), so it ships no JS. Two decorative icon chips sit inline in the sentence
 * (after the first word, before the last), like the reference's inline glyphs. Above it, a fanned deck of three photo
 * cards opens as it scrolls in (CSS view timeline). Reduced motion shows the final state.
 */
export function Statement({ copy, id }: { copy: HomePage["statement"]; id: string }) {
  const words = copy.quote.trim().split(/\s+/);
  const last = words.length - 1;
  // Shorter top padding: the deck itself separates this from the console above.
  return (
    <section id={id} tabIndex={-1} className="pt-12 pb-(--section-y) focus:outline-none max-md:overflow-x-clip md:pt-16">
      <div className="container-site flex flex-col items-center gap-10 text-center md:gap-12">
        <DeckShuffle className="statement-deck">
          <div className="statement-card statement-code" style={{ "--k": -1, "--a": 1 } as CSSProperties}>
            {homeUi.deckCode.map(([kind, text]) => (
              <p key={text} data-kind={kind}>
                {text}
              </p>
            ))}
          </div>
          {PHOTOS.map((image, k) => (
            <div key={image.src} className="statement-card" style={{ "--k": k, "--a": k } as CSSProperties}>
              <Img image={image} alt="" sizes="184px" className="object-cover" />
            </div>
          ))}
        </DeckShuffle>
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
        <p className="text-lead max-w-[52ch] text-graphite max-md:self-stretch max-md:text-left">{copy.body}</p>
      </div>
    </section>
  );
}
