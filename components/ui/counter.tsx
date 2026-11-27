"use client";

import { useEffect, useRef } from "react";
import { useMotionLevel } from "@/lib/motion/hooks";
import { cn } from "@/lib/utils";

/**
 * True-fact counter (DESIGN.md §5.14). The final value is in the server HTML and in an sr-only copy;
 * the visible digits count up once in view (1.2s ease-out) and stay static under reduced motion.
 */
export function Counter({ value, suffix, className }: { value: number; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const full = useMotionLevel() === "full";

  useEffect(() => {
    const el = ref.current;
    if (!el || !full) return;
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        // Zero it while still off-screen so the count never visibly jumps down.
        if (!entry?.isIntersecting) {
          el.textContent = "0";
          return;
        }
        io.disconnect();
        const start = performance.now();
        const step = (now: number) => {
          const p = Math.min(1, (now - start) / 1200);
          el.textContent = String(Math.round(value * (1 - Math.pow(1 - p, 3))));
          if (p < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      el.textContent = String(value);
    };
  }, [full, value]);

  return (
    <span className={cn("tabular", className)}>
      <span aria-hidden className="inline-block text-right" style={{ minWidth: `${String(value).length}ch` }}>
        <span ref={ref}>{value}</span>
        {suffix}
      </span>
      <span className="sr-only">
        {value}
        {suffix}
      </span>
    </span>
  );
}
