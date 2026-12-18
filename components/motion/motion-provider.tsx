"use client";

import { useEffect, useLayoutEffect } from "react";
import "lenis/dist/lenis.css";
import { gsapReady } from "@/lib/motion/gsap";
import { useHeavyMotion, useMediaQuery, useMotionLevel } from "@/lib/motion/hooks";
import { applyMotionAttrs } from "@/lib/motion/level";
import { getLenis, scrollToTarget, setLenis } from "@/lib/motion/scroll";

/**
 * Lenis under full motion (off under reduced motion). The wheel is smoothed only on the heavy tier with a fine pointer;
 * touch scrolling always stays native, so on phones Lenis only eases in-page jumps (anchors, back to top). Renders nothing.
 */
export function MotionProvider() {
  const full = useMotionLevel() === "full";
  const heavy = useHeavyMotion();
  const finePointer = useMediaQuery("(pointer: fine)");
  const smoothWheel = heavy && finePointer;

  // Dev Strict Mode resets <html> attributes on remount; re-apply them before paint (no-op in production).
  useLayoutEffect(() => applyMotionAttrs(), []);

  useEffect(() => {
    if (!full) return;
    let dead = false;
    let raf = 0;
    let offTicker: (() => void) | undefined;
    let instance: import("lenis").default | undefined;

    import("lenis").then(({ default: Lenis }) => {
      if (dead) return;
      // Eased, duration-based wheel scroll (the portfolio's settings): each wheel step glides to its target over
      // ~1s on a soft cubic-style curve, instead of the per-frame lerp, which felt quicker and more abrupt.
      const lenis = new Lenis({
        smoothWheel,
        syncTouch: false,
        duration: 1.05,
        easing: (t) => 1 - Math.pow(1 - t, 3.2),
        wheelMultiplier: 1,
      });
      instance = lenis;
      setLenis(lenis);
      const loop = (t: number) => {
        lenis.raf(t);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      // Once any scroll effect loads GSAP, hand the clock to gsap.ticker so ScrollTrigger and Lenis stay in sync.
      gsapReady.then(({ gsap, ScrollTrigger }) => {
        if (dead) return;
        cancelAnimationFrame(raf);
        // Keep Lenis on the clock it started with (rAF timestamps = performance.now()). gsap.ticker's own time counts
        // from when GSAP loaded, so handing that over mid-scroll ran Lenis's clock backwards and its damping blew up:
        // the page jumped to the top and stuck there for seconds.
        const tick = () => lenis.raf(performance.now());
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
        lenis.on("scroll", ScrollTrigger.update);
        offTicker = () => gsap.ticker.remove(tick);
      });
    });

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      offTicker?.();
      instance?.destroy();
      setLenis(null);
    };
  }, [full, smoothWheel]);

  // Same-page anchors go through Lenis (with the nav offset) and move focus to focusable targets.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!getLenis() || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href*='#']") as HTMLAnchorElement | null;
      if (!a) return;
      const url = new URL(a.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!target) return;
      e.preventDefault();
      // Keyboard-initiated (detail 0) jumps are instant: no animation on keyboard UI.
      scrollToTarget(target, e.detail === 0);
      history.pushState(null, "", url.hash);
      if (target.hasAttribute("tabindex")) target.focus({ preventScroll: true });
    };
    // Capture on window so this runs before next/link, which then sees defaultPrevented and stands down.
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
