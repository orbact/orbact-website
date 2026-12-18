"use client";

import { useCallback, type CSSProperties, type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type RevealProps = HTMLAttributes<HTMLElement> & {
  as?: "div" | "section" | "article" | "li" | "ul" | "figure" | "span" | "header";
  /** Stagger position among siblings (70ms each, cap at 6 per DESIGN.md). */
  index?: number;
};

/**
 * Fades children up once in view. CSS hides [data-reveal] only under `html.js[data-motion=full]`, so
 * no-JS and reduced motion always see content. Do not wrap above-the-fold content: it stays hidden until hydration.
 */
export function Reveal({ as = "div", index, style, ...rest }: RevealProps) {
  return <RevealBase as={as} index={index} style={style} attr="data-reveal" {...rest} />;
}

/** Image/media clip reveal: clip-path inset(0 0 100% 0) → inset(0) with a 1.06 → 1 scale on the child. */
export function ClipReveal({ as = "div", className, ...rest }: Omit<RevealProps, "index">) {
  return <RevealBase as={as} attr="data-clip" className={cn("overflow-hidden", className)} {...rest} />;
}

/**
 * Elements that come into view in the same frame reveal as one batch, staggered top-left to bottom-right (the
 * portfolio's ScrollTrigger.batch behaviour), so a row of cards cascades instead of popping in together.
 * An explicit `index` keeps its own stagger.
 */
let batch: HTMLElement[] = [];
/** Longest entrance (clip media settle, shell.css) plus a margin. */
const SETTLE_MS = 1700;
let batchFrame = 0;

function queueReveal(el: HTMLElement) {
  batch.push(el);
  if (batchFrame) return;
  batchFrame = requestAnimationFrame(() => {
    const items = batch
      .map((node) => ({ node, rect: node.getBoundingClientRect() }))
      .sort((a, b) => a.rect.top - b.rect.top || a.rect.left - b.rect.left);
    batch = [];
    batchFrame = 0;
    items.forEach(({ node }, i) => {
      const b = node.style.getPropertyValue("--reveal-i") ? 0 : Math.min(i, 4);
      if (b) node.style.setProperty("--reveal-b", String(b));
      node.setAttribute("data-revealed", "");
      // Once the entrance has played, hand transitions back to hover states (no reveal delay or long duration).
      setTimeout(() => node.setAttribute("data-settled", ""), b * 110 + SETTLE_MS);
    });
  });
}

function RevealBase({
  as = "div",
  index,
  style,
  attr,
  ...rest
}: RevealProps & { attr: "data-reveal" | "data-clip" }) {
  // Callback ref with cleanup (React 19): observe once, queue the reveal, disconnect.
  const observe = useCallback((el: HTMLElement | null) => {
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        queueReveal(el);
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const Tag = as;
  const s = index === undefined ? style : ({ ...style, "--reveal-i": Math.min(index, 6) } as CSSProperties);
  return <Tag ref={observe} {...{ [attr]: "" }} style={s} {...rest} />;
}
