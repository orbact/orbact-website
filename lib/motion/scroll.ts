import type Lenis from "lenis";

/** The active Lenis instance (null on touch, reduced motion and low power, where scroll is native). */
let lenis: Lenis | null = null;

export const setLenis = (instance: Lenis | null) => {
  lenis = instance;
};

export const getLenis = () => lenis;

/** Nav height plus breathing room; matches scroll-padding-top in globals.css. */
export const NAV_OFFSET = 88;

export function scrollToTarget(target: HTMLElement | number, immediate = false) {
  if (lenis) lenis.scrollTo(target, { offset: typeof target === "number" ? 0 : -NAV_OFFSET, immediate });
  else if (typeof target === "number") window.scrollTo({ top: target, behavior: "instant" });
  else target.scrollIntoView({ block: "start" });
}
