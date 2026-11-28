"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Item = { id: string; label: string };

/**
 * Sticky pill sub-nav with scroll-spy (DESIGN.md §7 Services). The section crossing the upper-middle band
 * is current (aria-current="true"); on narrow screens the track scrolls itself to keep it in view.
 */
export function ServiceSubnav({ items, label }: { items: Item[]; label: string }) {
  const [active, setActive] = useState<string | null>(null);
  const track = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const sections = items.map((i) => document.getElementById(i.id)).filter((el): el is HTMLElement => !!el);
    const visible = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visible.set(e.target.id, e.isIntersecting);
        const first = items.find((i) => visible.get(i.id));
        // Keep the last highlight while the band sits between two sections.
        if (first) setActive(first.id);
        else if (sections[0] && sections[0].getBoundingClientRect().top > window.innerHeight / 2) setActive(null);
      },
      { rootMargin: "-35% 0px -60% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [items]);

  useEffect(() => {
    const list = track.current;
    const link = active ? list?.querySelector<HTMLElement>(`[data-id="${active}"]`) : null;
    if (!list || !link || list.scrollWidth <= list.clientWidth) return;
    // Scroll only the track: scrollIntoView could also move the page.
    list.scrollTo({ left: link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2, behavior: "smooth" });
  }, [active]);

  return (
    <nav aria-label={label} className="svc-subnav flex justify-center px-3">
      <ul
        ref={track}
        className="svc-subnav-track flex max-w-full gap-1 overflow-x-auto rounded-pill bg-surface p-1 shadow-2"
      >
        {items.map((i) => {
          const current = active === i.id;
          return (
            <li key={i.id} className="shrink-0">
              <a
                href={`#${i.id}`}
                data-id={i.id}
                aria-current={current ? "true" : undefined}
                className={cn(
                  "press flex h-10 items-center rounded-pill px-4 text-small font-[560] whitespace-nowrap transition-colors duration-(--dur-hover)",
                  current ? "bg-ink text-paper shadow-btn-ink" : "text-graphite hover:text-ink",
                )}
              >
                {i.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
