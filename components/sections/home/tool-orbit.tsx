"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { RING_PATH } from "@/components/site/logo";
import type { ToolLogo } from "@/lib/content/tool-logos";
import { cn } from "@/lib/utils";
import { homeUi } from "./strings";

export type ToolGroup = { label: string; tools: { name: string; logo?: ToolLogo }[] };

// Ring radius (% of the orbit's width), loop time and direction, inner to outer.
const RINGS = [
  { r: 19, dur: "70s", reverse: false },
  { r: 32, dur: "95s", reverse: true },
  { r: 45.5, dur: "120s", reverse: false },
];

/** Near-black marks (ROS, YOLO, Next.js) vanish on the black panel, so they use their white reverse version. */
function markColour(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const lum = 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  return lum < 0.05 ? "var(--color-surface)" : hex;
}

/**
 * Tools we work with as an orbit around the Orbact mark: one ring per group, turning slowly in alternate
 * directions while each logo stays upright. Hovering a logo lifts only that logo and names it; hovering a
 * name or group in the list finds it in the orbit. The orbit is decorative (aria-hidden): the list beside it
 * carries every name. Under reduced motion the rings hold still.
 */
export function ToolOrbit({ groups }: { groups: ToolGroup[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<{ name?: string; group?: number } | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => el.toggleAttribute("data-offscreen", !entry?.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Groups past the third share the outer ring, spread evenly around it.
  const rings = RINGS.map((ring, i) => ({
    ...ring,
    tools: groups.flatMap((g, gi) => (Math.min(gi, RINGS.length - 1) === i ? g.tools.map((t) => ({ ...t, group: gi })) : [])),
  }));
  // Phones: every tool in two drifting strips instead of the grouped list.
  const all = groups.flatMap((g) => g.tools);
  const strips = [all.slice(0, Math.ceil(all.length / 2)), all.slice(Math.ceil(all.length / 2))];
  const isOn = (name: string, group: number) => !active || active.name === name || (active.name === undefined && active.group === group);

  return (
    <div className="grid items-center gap-10 max-md:grid-cols-[minmax(0,1fr)] max-md:gap-7 lg:grid-cols-12 lg:gap-8">
      <div
        ref={ref}
        aria-hidden
        className="orbit relative mx-auto aspect-square w-full max-w-[22rem] max-md:max-w-[17rem] md:max-w-[26rem] lg:col-span-7 lg:col-start-6 lg:row-start-1"
        data-active={active ? "" : undefined}
      >
        {rings.map((ring, i) => (
          <span key={`line-${i}`} className="orbit-line" style={{ "--r": ring.r } as CSSProperties} />
        ))}
        <span className="orbit-core">
          <svg viewBox="0 0 200 200" className="size-[46%] fill-ink" focusable="false">
            <path d={RING_PATH} />
          </svg>
        </span>
        {rings.map((ring, i) => (
          <div
            key={`ring-${i}`}
            className="orbit-ring"
            data-reverse={ring.reverse || undefined}
            style={{ "--dur": ring.dur } as CSSProperties}
          >
            {ring.tools.map((tool, k) => {
              const angle = (360 / ring.tools.length) * k + i * 22 - 90;
              const on = isOn(tool.name, tool.group);
              return (
                <span
                  key={tool.name}
                  className="orbit-pos"
                  style={{ "--a": `${angle}deg`, "--r": ring.r } as CSSProperties}
                  data-dim={on ? undefined : ""}
                  data-hit={active?.name === tool.name ? "" : undefined}
                  onPointerEnter={() => setActive({ name: tool.name })}
                  onPointerLeave={() => setActive(null)}
                >
                  <span className="orbit-upright">
                    <span className="orbit-tool" data-name={tool.logo?.title ?? tool.name}>
                      {tool.logo ? (
                        <svg viewBox="0 0 24 24" className="size-full" focusable="false" style={{ fill: markColour(tool.logo.hex) }}>
                          <path d={tool.logo.path} />
                        </svg>
                      ) : (
                        <span className="orbit-word">{tool.name}</span>
                      )}
                    </span>
                  </span>
                </span>
              );
            })}
          </div>
        ))}
      </div>

      <div className="tool-strip">
        {strips.map((row, ri) => (
          // Focusable: under reduced motion the row scrolls by touch and holds no controls.
          <div
            key={ri}
            className="tool-strip-row"
            data-reverse={ri % 2 === 1 || undefined}
            tabIndex={0}
            role="region"
            aria-label={homeUi.tools.stripLabel(ri + 1)}
          >
            {[false, true].map((copy) => (
              <ul key={String(copy)} className="tool-strip-track" aria-hidden={copy || undefined}>
                {row.map((t) => (
                  <li key={t.name}>
                    {t.logo && (
                      <svg viewBox="0 0 24 24" aria-hidden focusable="false" className="size-4 shrink-0" style={{ fill: markColour(t.logo.hex) }}>
                        <path d={t.logo.path} />
                      </svg>
                    )}
                    {t.name}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        ))}
      </div>

      <ul className="grid gap-x-8 gap-y-5 max-md:hidden sm:grid-cols-2 lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:grid-cols-1 xl:grid-cols-2">
        {groups.map((g, gi) => (
          <li key={g.label} className="flex flex-col gap-3">
            <h3
              className={cn(
                "text-small uppercase tracking-[0.08em] transition-colors duration-(--dur-hover)",
                active?.group === gi && active.name === undefined ? "text-accent" : "text-fog",
              )}
              onPointerEnter={() => setActive({ group: gi })}
              onPointerLeave={() => setActive(null)}
            >
              {g.label}
            </h3>
            <ul className="flex flex-wrap gap-x-4 gap-y-2">
              {g.tools.map((t) => (
                <li
                  key={t.name}
                  className={cn(
                    "inline-flex items-center gap-2 text-body transition-colors duration-(--dur-hover)",
                    active?.name === t.name ? "text-accent" : "text-surface",
                  )}
                  onPointerEnter={() => setActive({ name: t.name })}
                  onPointerLeave={() => setActive(null)}
                >
                  {t.logo && (
                    <svg viewBox="0 0 24 24" aria-hidden focusable="false" className="size-4 shrink-0" style={{ fill: markColour(t.logo.hex) }}>
                      <path d={t.logo.path} />
                    </svg>
                  )}
                  {t.name}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
