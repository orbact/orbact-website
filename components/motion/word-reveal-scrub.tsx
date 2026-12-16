"use client";

import { useLayoutEffect, useRef } from "react";
import { useGsapEffect, useMotionLevel } from "@/lib/motion/hooks";

/** Hidden marker inside a WordReveal; scrubs its parent's words 0.5 → 1 (legible from the start) between 80% and 30% of the viewport. */
export function WordRevealScrub() {
  const ref = useRef<HTMLSpanElement>(null);
  const parent = useRef<HTMLElement | null>(null);
  const full = useMotionLevel() === "full";

  // The marker is display:none, so observe the text element itself. Layout effects run before useGsapEffect's effect.
  useLayoutEffect(() => {
    parent.current = ref.current?.parentElement ?? null;
  }, []);

  useGsapEffect(parent, full, ({ gsap }, el) => {
    gsap.fromTo(
      el.querySelectorAll("[data-word]"),
      { opacity: 0.8 },
      {
        opacity: 1,
        ease: "none",
        stagger: 0.1,
        scrollTrigger: { trigger: el, start: "top 80%", end: "top 30%", scrub: true },
      },
    );
  });

  return <span ref={ref} hidden />;
}
