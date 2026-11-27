"use client";

import { useEffect, useRef } from "react";

/**
 * 2px rose bar (DESIGN.md §5.17). CSS scroll-driven animation where supported; otherwise a passive,
 * rAF-throttled listener writes --p. Hidden on pages shorter than two viewports.
 */
export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const root = document.documentElement;
    const native = CSS.supports("animation-timeline: scroll()");
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = root.scrollHeight - window.innerHeight;
      el.style.setProperty("--p", String(max > 0 ? window.scrollY / max : 0));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const measure = () => {
      el.hidden = root.scrollHeight < window.innerHeight * 2;
      if (!native) onScroll();
    };
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", measure, { passive: true });
    if (!native) window.addEventListener("scroll", onScroll, { passive: true });
    measure();
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return <div ref={ref} hidden aria-hidden="true" className="scroll-progress" />;
}
