"use client";

import { useRef, type ReactNode } from "react";
import { useGsapEffect, useHeavyMotion, useMediaQuery } from "@/lib/motion/hooks";

/**
 * Roadmap progress line (DESIGN.md §7 About): the line draws across the three stages as the section scrolls by,
 * lighting each later stage as it arrives. ≥1024 + heavy motion only; otherwise the server markup is the static line.
 */
export function RoadmapScrub({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const heavy = useHeavyMotion();
  const desktop = useMediaQuery("(min-width: 1024px)");

  useGsapEffect(ref, heavy && desktop, ({ gsap }, el) => {
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: el, start: "top 75%", end: "bottom 55%", scrub: 0.5 },
    });
    tl.fromTo(el.querySelector("[data-fill]"), { scaleX: 0 }, { scaleX: 1, duration: 1 });
    el.querySelectorAll("[data-stage-later]").forEach((stage, i) => {
      tl.fromTo(stage, { opacity: 0.35 }, { opacity: 1, duration: 0.05 }, 0.45 + i * 0.5);
    });
  });

  return <div ref={ref}>{children}</div>;
}
