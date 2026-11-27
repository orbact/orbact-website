import { Fragment, createElement } from "react";
import { WordRevealScrub } from "./word-reveal-scrub";

type WordRevealProps = {
  text: string;
  as?: "p" | "h1" | "h2" | "h3" | "blockquote";
  className?: string;
};

/**
 * Server-split word spans (no SplitText runtime). Spans stay inline so the sentence reads as one
 * string to assistive tech; the client scrub only changes opacity and is a no-op under reduced motion.
 */
export function WordReveal({ text, as = "p", className }: WordRevealProps) {
  const words = text.trim().split(/\s+/);
  return createElement(
    as,
    { className },
    words.map((word, i) => (
      <Fragment key={i}>
        <span data-word="">{word}</span>
        {i < words.length - 1 ? " " : null}
      </Fragment>
    )),
    <WordRevealScrub key="scrub" />,
  );
}
