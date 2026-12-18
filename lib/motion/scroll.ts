import type Lenis from "lenis";

/** The active Lenis instance (null under reduced motion, where every scroll is native and instant). */
let lenis: Lenis | null = null;

export const setLenis = (instance: Lenis | null) => {
  lenis = instance;
};

export const getLenis = () => lenis;

/** Length of an eased in-page jump (anchors, back to top), in seconds. */
export const JUMP_DURATION = 1.2;

/**
 * In-page jump. Lenis already subtracts the html scroll-padding-top (nav height + 16px, globals.css) and any
 * scroll-margin-top, so no extra offset is passed: adding one too landed anchors a nav-height below their target.
 */
export function scrollToTarget(target: HTMLElement | number, immediate = false) {
  if (lenis) lenis.scrollTo(target, { duration: JUMP_DURATION, immediate });
  else if (typeof target === "number") window.scrollTo({ top: target, behavior: "instant" });
  else target.scrollIntoView({ block: "start" });
}
