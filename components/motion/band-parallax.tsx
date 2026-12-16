"use client";

import { useEffect, useRef } from "react";
import { useMediaQuery, useMotionLevel } from "@/lib/motion/hooks";

/**
 * Sets --px/--py (-1 to 1) on the parent band from the pointer's position over it, so floating discs
 * can drift toward it by their own depth. Fine pointer + full motion only; otherwise the discs stay put.
 */
export function BandParallax() {
  const ref = useRef<HTMLSpanElement>(null);
  const full = useMotionLevel() === "full";
  const fine = useMediaQuery("(hover: hover) and (pointer: fine)");

  useEffect(() => {
    const band = ref.current?.parentElement;
    if (!band || !full || !fine) return;
    let raf = 0;
    let last: PointerEvent | undefined;
    const onMove = (ev: PointerEvent) => {
      last = ev;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (!last) return;
        const r = band.getBoundingClientRect();
        const clamp = (v: number) => Math.max(-1, Math.min(1, v));
        band.style.setProperty("--px", clamp(((last.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
        band.style.setProperty("--py", clamp(((last.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
      });
    };
    const onLeave = () => {
      band.style.removeProperty("--px");
      band.style.removeProperty("--py");
    };
    band.addEventListener("pointermove", onMove, { passive: true });
    band.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      band.removeEventListener("pointermove", onMove);
      band.removeEventListener("pointerleave", onLeave);
      onLeave();
    };
  }, [full, fine]);

  return <span ref={ref} hidden />;
}
