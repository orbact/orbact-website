"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

/**
 * Text-only marquee (DESIGN.md §5.13): CSS keyframes on a duplicated, aria-hidden track. Pauses on hover,
 * focus-within and off-screen; under reduced motion it becomes a static wrapped list (WCAG 2.2.2).
 */
export function Marquee({
  items,
  reverse,
  duration = 40,
  className,
  itemClassName,
}: {
  items: string[];
  reverse?: boolean;
  /** Seconds per loop. */
  duration?: number;
  className?: string;
  itemClassName?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => el.toggleAttribute("data-offscreen", !entry?.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const li = cn("face-h3 text-h3 whitespace-nowrap text-graphite xl:text-mute transition-colors duration-(--dur-hover) hover:text-ink", itemClassName);
  return (
    <div
      ref={ref}
      className={cn("marquee", className)}
      data-reverse={reverse || undefined}
      style={{ "--marquee-dur": `${duration}s` } as CSSProperties}
    >
      <ul className="marquee-track">
        {items.map((item) => (
          <li key={item} className={li}>
            {item}
          </li>
        ))}
      </ul>
      <ul className="marquee-track" aria-hidden="true">
        {items.map((item) => (
          <li key={item} className={li}>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
