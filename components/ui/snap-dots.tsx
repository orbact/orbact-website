"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { ui } from "@/lib/i18n";
import { useMotionLevel } from "@/lib/motion/hooks";
import { cn } from "@/lib/utils";

/**
 * Phones only (`md:hidden`): position dots under a horizontal scroll-snap row (`target` is the row's id). They follow
 * the snapped card, jump to a card on tap, and give a light haptic tick on each change where the device supports it.
 */
/** Above this many cards the row shows a counter instead of dots. */
const COUNTER_FROM = 8;

export function SnapDots({ target, count, className }: { target: string; count: number; className?: string }) {
  const [active, setActive] = useState(0);
  const reduced = useMotionLevel() === "reduced";

  useEffect(() => {
    const row = document.getElementById(target);
    if (!row) return;
    // Only the cards: a row can also hold decoration that phones hide (the roadmap's track, for one).
    const items = (Array.from(row.children) as HTMLElement[]).filter((c) => getComputedStyle(c).display !== "none");
    let current = 0;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const i = items.indexOf(e.target as HTMLElement);
          if (i < 0 || i === current) continue;
          current = i;
          setActive(i);
          if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(6);
        }
      },
      { root: row, threshold: 0.6 },
    );
    items.forEach((item) => io.observe(item));
    // While the row scrolls sideways it must be reachable by keyboard; wider layouts that do not scroll keep their tab order.
    let added = false;
    const ro = new ResizeObserver(() => {
      const scrolls = row.scrollWidth > row.clientWidth + 1 && window.matchMedia("(max-width: 767px)").matches;
      if (scrolls && !row.hasAttribute("tabindex")) {
        row.tabIndex = 0;
        added = true;
      } else if (!scrolls && added) {
        row.removeAttribute("tabindex");
        added = false;
      }
    });
    ro.observe(row);
    return () => {
      io.disconnect();
      ro.disconnect();
      if (added) row.removeAttribute("tabindex");
    };
  }, [target]);

  const go = (i: number) => {
    const row = document.getElementById(target);
    const item = row ? ([...row.children] as HTMLElement[]).filter((c) => getComputedStyle(c).display !== "none")[i] : undefined;
    if (!row || !item) return;
    const pad = parseFloat(getComputedStyle(row).paddingLeft) || 0;
    const left = row.scrollLeft + item.getBoundingClientRect().left - row.getBoundingClientRect().left - pad;
    row.scrollTo({ left, behavior: reduced ? "auto" : "smooth" });
  };

  if (count < 2) return null;
  // A long row (the works page has 24 cards) gets a counter with previous and next buttons: 24 dots can't be read
  // as a position or hit with a thumb.
  if (count > COUNTER_FROM) {
    return (
      <div role="group" aria-label={ui.snap.label} className={cn("snap-dots snap-count md:hidden", className)}>
        <button type="button" aria-label={ui.snap.prev} disabled={active === 0} onClick={() => go(active - 1)} className="snap-step">
          <ChevronLeft aria-hidden className="size-4" strokeWidth={2} />
        </button>
        <span aria-live="polite" className="snap-pos">
          {ui.snap.position(active + 1, count)}
        </span>
        <button type="button" aria-label={ui.snap.next} disabled={active >= count - 1} onClick={() => go(active + 1)} className="snap-step">
          <ChevronRight aria-hidden className="size-4" strokeWidth={2} />
        </button>
      </div>
    );
  }
  return (
    <div role="group" aria-label={ui.snap.label} className={cn("snap-dots md:hidden", className)}>
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          aria-label={ui.snap.goTo(i + 1, count)}
          aria-current={i === active ? "true" : undefined}
          onClick={() => go(i)}
          className="snap-dot"
        />
      ))}
    </div>
  );
}
