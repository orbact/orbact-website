"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useMediaQuery, useMotionLevel } from "@/lib/motion/hooks";

const FIELD = 60;
const MAX = 6;

/** Pulls its child toward the pointer within a 60px field, max 6px. Fine pointer + full motion only (DESIGN.md §6.5). */
export function Magnetic({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLSpanElement>(null);
  const inner = useRef<HTMLSpanElement>(null);
  const full = useMotionLevel() === "full";
  const fine = useMediaQuery("(hover: hover) and (pointer: fine)");

  useEffect(() => {
    const box = outer.current;
    const el = inner.current;
    if (!full || !fine || !box || !el) return;
    let raf = 0;
    let active = false;
    let last: PointerEvent | undefined;
    const onMove = (ev: PointerEvent) => {
      last = ev;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const e = last;
        if (!e) return;
        // Measure the untransformed wrapper so the pull never feeds back into the rect.
        const r = box.getBoundingClientRect();
        const inside =
          e.clientX > r.left - FIELD && e.clientX < r.right + FIELD && e.clientY > r.top - FIELD && e.clientY < r.bottom + FIELD;
        if (inside) {
          const dx = e.clientX - (r.left + r.width / 2);
          const dy = e.clientY - (r.top + r.height / 2);
          const clamp = (v: number) => Math.max(-MAX, Math.min(MAX, v * 0.15));
          el.style.transitionDuration = "400ms";
          el.style.transform = `translate3d(${clamp(dx)}px, ${clamp(dy)}px, 0)`;
          active = true;
        } else if (active) {
          el.style.transitionDuration = "500ms";
          el.style.transform = "";
          active = false;
        }
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
      el.style.transform = "";
    };
  }, [full, fine]);

  return (
    <span ref={outer} className="inline-flex">
      <span ref={inner} className="inline-flex transition-transform ease-out">
        {children}
      </span>
    </span>
  );
}
