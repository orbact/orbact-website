"use client";

import { useRef, type ReactNode } from "react";

/**
 * The statement deck's wrapper. On phones a tap deals the cards round: the front card moves to the back and the
 * others step forward (the positions are the same --k/--a the server renders, so wider screens are untouched).
 * Decorative and aria-hidden, like the deck itself.
 */
export function DeckShuffle({ className, children }: { className?: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const turn = useRef(0);
  const deal = () => {
    const el = root.current;
    if (!el || !window.matchMedia("(max-width: 767px)").matches) return;
    turn.current += 1;
    // From the first deal on, the cards glide (the scroll-in burst has played by then).
    el.dataset.dealt = "";
    const cards = Array.from(el.children) as HTMLElement[];
    cards.forEach((card, i) => {
      const k = ((i + turn.current) % cards.length) - 1;
      card.style.setProperty("--k", String(k));
      card.style.setProperty("--a", String(Math.abs(k)));
    });
    navigator.vibrate?.(8);
  };
  return (
    <div ref={root} aria-hidden className={className} onClick={deal}>
      {children}
    </div>
  );
}
