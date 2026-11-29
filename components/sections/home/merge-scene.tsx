"use client";

import { useEffect } from "react";

/**
 * Turns on the statement → services scene in merge.css and tells each card where the deck sits, as --dx/--dy/--s/--fan
 * (layout offsets, so the running animation never skews the measurement). Wide screens hold the section while the
 * deck flies from above the sentence into the row ("pin"); phones and tablets deal the deck out of the first card
 * ("deal"). No scroll timelines or reduced motion: no scene, and the markup is the finished section.
 */
export function MergeScene({ target }: { target: string }) {
  useEffect(() => {
    const root = document.getElementById(target);
    if (!root || !CSS.supports("animation-timeline: view()")) return;
    const wide = window.matchMedia("(min-width: 1024px) and (min-height: 640px)");
    const at = (el: HTMLElement) => {
      let x = 0;
      let y = 0;
      for (let n: HTMLElement | null = el; n && n !== root; n = n.offsetParent as HTMLElement | null) {
        x += n.offsetLeft;
        y += n.offsetTop;
      }
      return { x, y };
    };
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (document.documentElement.dataset.motion === "reduced") {
          delete root.dataset.scene;
          return;
        }
        const pin = wide.matches;
        root.dataset.scene = pin ? "pin" : "deal";
        const cards = [...root.querySelectorAll<HTMLElement>(".merge-card")];
        const anchor = pin ? root.querySelector<HTMLElement>(".merge-anchor") : cards[0];
        if (!anchor || !cards.length) return;
        const a = at(anchor);
        // Deal: the deck fans around the middle of the row as it sits on screen, level with the first card.
        const row = cards[0].parentElement as HTMLElement;
        const midX = pin ? a.x + anchor.offsetWidth / 2 : at(row).x + row.clientWidth / 2;
        for (const card of cards) {
          const c = at(card);
          const w = card.offsetWidth;
          const h = card.offsetHeight;
          const s = pin ? Math.min(anchor.offsetWidth / w, anchor.offsetHeight / h) : 0.5;
          // Pin: the deck hangs from the anchor's top edge. Deal: it sits centred on the first card.
          const deckY = pin ? a.y + (h * s) / 2 : a.y + anchor.offsetHeight / 2;
          card.style.setProperty("--dx", `${midX - (c.x + w / 2)}px`);
          card.style.setProperty("--dy", `${deckY - (c.y + h / 2)}px`);
          card.style.setProperty("--s", String(s));
          card.style.setProperty("--fan", `${(pin ? 0.96 : 0.66) * w * s}px`);
        }
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    wide.addEventListener("change", measure);
    const mo = new MutationObserver(measure);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
    document.fonts?.ready.then(measure);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      wide.removeEventListener("change", measure);
      mo.disconnect();
      delete root.dataset.scene;
    };
  }, [target]);
  return null;
}
