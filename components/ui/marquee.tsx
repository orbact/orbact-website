"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { ToolLogo } from "@/lib/content/tool-logos";
import { cn } from "@/lib/utils";

/**
 * Text-only marquee (DESIGN.md): CSS keyframes on a duplicated, aria-hidden track. Pauses on hover,
 * focus-within and off-screen; under reduced motion it becomes a static wrapped list (WCAG 2.2.2).
 */
export function Marquee({
  items,
  reverse,
  duration = 40,
  className,
  itemClassName,
  logos,
}: {
  items: string[];
  /** Optional marks shown before matching item names, in their own brand colours. */
  logos?: Record<string, ToolLogo>;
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

  const li = cn(logos && "inline-flex items-center gap-[0.4em]", "face-h3 text-h3 text-graphite xl:text-mute transition-colors duration-(--dur-hover) hover:text-ink", itemClassName);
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
            <ItemMark logo={logos?.[item]} />
            {item}
          </li>
        ))}
      </ul>
      <ul className="marquee-track" aria-hidden="true">
        {items.map((item) => (
          <li key={item} className={li}>
            <ItemMark logo={logos?.[item]} />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ItemMark({ logo }: { logo?: ToolLogo }) {
  if (!logo) return null;
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className="logo-edge size-[0.78em] shrink-0 fill-current"
      style={{ color: logo.hex }}
    >
      <path d={logo.path} />
    </svg>
  );
}
