"use client";

import { useRef, type ReactNode } from "react";
import { useGsapEffect, useHeavyMotion, useMediaQuery } from "@/lib/motion/hooks";

/**
 * Pins "How they connect" and assembles the layer diagram as you scroll (DESIGN.md §6.4 layer diagram pin):
 * foundation, then Automation, Agents, the human checkpoint and Robotics, each lighting its connector and
 * its step in the example chain. ≥1024 + heavy motion only; everywhere else the server markup is the static diagram.
 */
export function ConnectPin({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const heavy = useHeavyMotion();
  const desktop = useMediaQuery("(min-width: 1024px)");

  const pinned = heavy && desktop;

  useGsapEffect(ref, pinned, ({ gsap }, el) => {
    const q = <T extends Element>(s: string) => gsap.utils.toArray<T>(el.querySelectorAll(s));
    const layer = (i: number) => el.querySelector(`[data-layer="${i}"]`);
    const step = (i: number) => el.querySelector(`[data-step="${i}"]`);
    const conn = (i: string) => el.querySelector(`[data-connector="${i}"]`);

    gsap.set(q("[data-step]"), { opacity: 0.32 });
    const tl = gsap.timeline({
      defaults: { ease: "power2.out", duration: 1 },
      scrollTrigger: { trigger: el, start: "top top", end: "+=220%", pin: true, scrub: 0.6, anticipatePin: 1 },
    });
    tl.from(layer(0), { opacity: 0, y: 24 })
      .from(layer(1), { opacity: 0, y: 48 })
      .to(step(1), { opacity: 1, duration: 0.6 }, "<")
      .from(conn("1"), { scaleY: 0 })
      .from(layer(2), { opacity: 0, y: 48 })
      .to(step(2), { opacity: 1, duration: 0.6 }, "<")
      .from(conn("2a"), { scaleY: 0 })
      .from(el.querySelector("[data-checkpoint]"), { opacity: 0, scale: 0.6 })
      .from(conn("2b"), { scaleY: 0 })
      .from(layer(3), { opacity: 0, y: 48 })
      .to(step(3), { opacity: 1, duration: 0.6 }, "<")
      .to({}, { duration: 0.6 });
  });

  return (
    // Full-height only while pinned; the static diagram keeps its natural height (it sits far below the fold, so no CLS).
    <div ref={ref} className={pinned ? "flex min-h-svh items-center" : undefined}>
      {children}
    </div>
  );
}
