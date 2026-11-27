"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Nav behaviour (DESIGN.md §5.1): an in-flow sentinel flips data-scrolled past 80px; scrolling down past
 * 400px sets data-hidden, scrolling up clears it. CSS does the morph and keeps it visible on focus-within.
 */
export function HeaderShell({ children }: { children: ReactNode }) {
  const header = useRef<HTMLElement>(null);
  const sentinel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = header.current;
    const s = sentinel.current;
    if (!h || !s) return;
    const io = new IntersectionObserver(([entry]) => h.toggleAttribute("data-scrolled", !entry?.isIntersecting));
    io.observe(s);
    let last = window.scrollY;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        if (Math.abs(y - last) < 6) return;
        h.toggleAttribute("data-hidden", y > last && y > 400);
        last = y;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div ref={sentinel} aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-20" />
      <header ref={header} className="site-header">
        {children}
      </header>
    </>
  );
}
