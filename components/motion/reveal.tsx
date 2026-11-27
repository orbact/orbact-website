"use client";

import { useCallback, type CSSProperties, type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type RevealProps = HTMLAttributes<HTMLElement> & {
  as?: "div" | "section" | "article" | "li" | "ul" | "figure" | "span" | "header";
  /** Stagger position among siblings (40ms each, cap at 6 per DESIGN.md §6.3). */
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

function RevealBase({
  as = "div",
  index,
  style,
  attr,
  ...rest
}: RevealProps & { attr: "data-reveal" | "data-clip" }) {
  // Callback ref with cleanup (React 19): observe once, mark revealed, disconnect.
  const observe = useCallback((el: HTMLElement | null) => {
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        el.setAttribute("data-revealed", "");
        io.disconnect();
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
