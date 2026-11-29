"use client";

import { useEffect } from "react";

/**
 * Turns on the statement → services scene in merge.css and tells each card where the deck sits (--dx/--dy, per-axis
 * --sx/--sy, the face's --fy/--fh) and, on wide screens, when to move (--a0/--a1 burst, --b0/--b1 flight,
 * --o0/--o1 open, as offsets on the section's cover timeline). All values come from layout offsets, so the running
 * animation never skews them.
 * Wide screens ("fly"): the page keeps scrolling at full size; the deck bursts above the sentence, then the cards ride
 * along on screen, revolving, and settle into their bento slots as those arrive. Phones and tablets ("deal"): the deck
 * sits on the card row and deals out. No scroll timelines or reduced motion: no scene, the markup is the finished
 * section.
 */
export function MergeScene({ target }: { target: string }) {
  useEffect(() => {
    const root = document.getElementById(target);
    if (!root || !CSS.supports("animation-timeline: view()")) return;
    const wide = window.matchMedia("(min-width: 1024px)");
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
        const fly = wide.matches;
        root.dataset.scene = fly ? "fly" : "deal";
        const cards = [...root.querySelectorAll<HTMLElement>(".merge-card")];
        const anchor = fly ? root.querySelector<HTMLElement>(".merge-anchor") : cards[0];
        const row = cards[0]?.parentElement;
        const h2 = root.querySelector<HTMLElement>(".merge-statement h2");
        if (!anchor || !row || !h2 || !cards.length) return;
        const a = at(anchor);
        const midX = fly ? a.x + anchor.offsetWidth / 2 : at(row).x + row.clientWidth / 2;

        // Scroll positions, as offsets on the section's cover timeline (cover 0 = section top at the viewport bottom).
        const H = window.innerHeight;
        const top = root.getBoundingClientRect().top + window.scrollY;
        const off = (y: number) => `${Math.round(y - (top - H))}px`;
        const anchorTop = top + a.y;
        const h2Top = top + at(h2).y;
        const rowTop = top + at(row).y;
        if (fly) {
          root.style.setProperty("--l0", off(h2Top - 0.4 * H));
          root.style.setProperty("--l1", off(h2Top - 0.12 * H));
          root.style.setProperty("--h0", off(rowTop - 0.62 * H));
          root.style.setProperty("--h1", off(rowTop - 0.3 * H));
        }

        for (const card of cards) {
          const c = at(card);
          const w = card.offsetWidth;
          const h = card.offsetHeight;
          // Fly: each card shrinks to the anchor's 4:5 deck card and its face is counter-scaled, so the deck reads as
          // three undistorted cards whatever each card's bento shape. Deal: all cards share a shape; uniform scale.
          const deckW = fly ? anchor.offsetWidth : w * 0.5;
          const deckH = fly ? anchor.offsetHeight : h * 0.5;
          const sx = deckW / w;
          const sy = deckH / h;
          const deckY = fly ? a.y + deckH / 2 : a.y + anchor.offsetHeight / 2;
          card.style.setProperty("--dx", `${midX - (c.x + w / 2)}px`);
          card.style.setProperty("--dy", `${deckY - (c.y + h / 2)}px`);
          card.style.setProperty("--sx", String(sx));
          card.style.setProperty("--sy", String(sy));
          card.style.setProperty("--fy", String(fly ? sx / sy : 1));
          card.style.setProperty("--fh", `${fly ? (w * deckH) / deckW : h}px`);
          card.style.setProperty("--fan", `${(fly ? 0.96 : 0.66) * deckW}px`);
          if (!fly) continue;
          const lag = (parseFloat(card.style.getPropertyValue("--c")) || 0) * 0.04 * H;
          const land = rowTop - 0.2 * H + lag;
          card.style.setProperty("--a0", off(anchorTop - 0.95 * H));
          card.style.setProperty("--a1", off(anchorTop + deckH / 2 - 0.62 * H));
          card.style.setProperty("--b0", off(h2Top - 0.36 * H + lag));
          card.style.setProperty("--b1", off(land));
          card.style.setProperty("--o0", off(land - 0.04 * H));
          card.style.setProperty("--o1", off(land + 0.16 * H));
        }
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    wide.addEventListener("change", measure);
    window.addEventListener("resize", measure);
    const mo = new MutationObserver(measure);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-motion"],
    });
    document.fonts?.ready.then(measure);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      wide.removeEventListener("change", measure);
      window.removeEventListener("resize", measure);
      mo.disconnect();
      delete root.dataset.scene;
    };
  }, [target]);
  return null;
}
