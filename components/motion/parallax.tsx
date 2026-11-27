"use client";

import { useRef, type HTMLAttributes } from "react";
import { useGsapEffect, useHeavyMotion, useMediaQuery } from "@/lib/motion/hooks";

type ParallaxProps = HTMLAttributes<HTMLDivElement> & {
  /** Layer speed relative to scroll: 0.85 backdrop, 1 subject, 1.12 overlay (DESIGN.md §6.4). */
  speed?: number;
};

/** Scrubbed translateY layer, ≥1024 + fine pointer + heavy motion only. Max travel ±80px. */
export function Parallax({ speed = 0.85, ...rest }: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const heavy = useHeavyMotion();
  const desktop = useMediaQuery("(min-width: 1024px) and (pointer: fine)");
  const range = Math.max(-80, Math.min(80, (1 - speed) * 500));

  useGsapEffect(ref, heavy && desktop && range !== 0, ({ gsap }, el) => {
    gsap.fromTo(
      el,
      { y: -range },
      { y: range, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
    );
  });

  return <div ref={ref} {...rest} />;
}
