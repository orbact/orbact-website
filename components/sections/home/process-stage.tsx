"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { ProcessPhase } from "@/lib/content/types";
import {
  useGsapEffect,
  useHeavyMotion,
  useMediaQuery,
} from "@/lib/motion/hooks";
import { homeUi } from "./strings";

const pad = (n: number) => String(n).padStart(2, "0");

// Ring geometry (viewBox units): the open ring split into one arc per phase, the gap at 10:30 like the logo.
const C = 200;
const R = 150;
const GAP_AT = 135;
const GAP = 52;
const SPACE = 3;
const pt = (deg: number, r = R) => {
  const a = (deg * Math.PI) / 180;
  return `${(C + r * Math.cos(a)).toFixed(2)} ${(C - r * Math.sin(a)).toFixed(2)}`;
};

/**
 * "How we work" (DESIGN.md §6.4). ≥1024 with heavy motion: GSAP pins the stage for 6 × 70vh; scroll progress
 * drives the arc fills, the active phase cross-fades, and it snaps to phases. Otherwise: stacked cards with a
 * sticky progress rail (mobile) or a sticky ring (desktop), the active phase taken from the viewport centre.
 */
export function ProcessStage({ phases }: { phases: ProcessPhase[] }) {
  const heavy = useHeavyMotion();
  const desktop = useMediaQuery("(min-width: 1024px)");
  const pin = heavy && desktop;
  const n = phases.length;
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const fills = useRef<(SVGPathElement | null)[]>([]);

  // Stacked: the phase crossing the middle of the viewport is active; arcs up to it are full.
  useEffect(() => {
    if (pin) return;
    const items = root.current?.querySelectorAll<HTMLElement>("[data-phase]");
    if (!items?.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting)
            setActive(Number((e.target as HTMLElement).dataset.phase));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pin]);

  useEffect(() => {
    if (pin) return;
    fills.current.forEach((p, i) =>
      p?.style.setProperty("stroke-dashoffset", i <= active ? "0" : "1"),
    );
  }, [active, pin]);

  useGsapEffect(root, pin, ({ ScrollTrigger }, el) => {
    const steps = n - 1;
    let current = -1;
    const update = (progress: number) => {
      const t = progress * steps;
      fills.current.forEach((p, i) =>
        p?.style.setProperty(
          "stroke-dashoffset",
          String(1 - Math.min(1, Math.max(0, t - i + 1))),
        ),
      );
      const idx = Math.round(t);
      if (idx !== current) {
        current = idx;
        setActive(idx);
      }
    };
    // Pin the stage inside this block wrapper: GSAP turns pinSpacing off when a pin's parent is a flex container.
    const stage = el.firstElementChild as HTMLElement;
    ScrollTrigger.create({
      trigger: stage,
      pin: stage,
      pinSpacing: true,
      start: "top top",
      end: () => `+=${window.innerHeight * 0.7 * n}`,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      snap: {
        snapTo: 1 / steps,
        duration: { min: 0.2, max: 0.5 },
        delay: 0.08,
        ease: "power1.inOut",
      },
      onUpdate: (self) => update(self.progress),
      onRefresh: (self) => update(self.progress),
    });
    update(0);
    // Triggers below were measured before the pin spacer existed.
    requestAnimationFrame(() => ScrollTrigger.refresh());
  });

  const seg = (360 - GAP - SPACE * (n - 1)) / n;
  const arcs = phases.map((p, i) => {
    const a0 = GAP_AT - GAP / 2 - i * (seg + SPACE);
    const a1 = a0 - seg;
    const mid = (a0 + a1) / 2;
    const cos = Math.cos((mid * Math.PI) / 180);
    return {
      key: p.title,
      d: `M ${pt(a0)} A ${R} ${R} 0 0 1 ${pt(a1)}`,
      label: pt(mid, R + 36)
        .split(" ")
        .map(Number) as [number, number],
      anchor: (cos > 0.3 ? "start" : cos < -0.3 ? "end" : "middle") as
        "start" | "end" | "middle",
    };
  });
  const [gx, gy] = pt(GAP_AT).split(" ").map(Number) as [number, number];
  const [lx, ly] = pt(GAP_AT, R + 40)
    .split(" ")
    .map(Number) as [number, number];

  return (
    <div ref={root}>
      <div className="proc" data-mode={pin ? "pin" : "stack"}>
        <div
          aria-hidden
          className="proc-rail"
          style={{ "--p": (active + 1) / n } as CSSProperties}
        >
          <span className="rail-track">
            <span className="rail-fill" />
          </span>
          {phases.map((p, i) => (
            <span
              key={p.title}
              className="rail-dot"
              style={{
                top: `calc(${(i / (n - 1)) * 100}% - ${(i / (n - 1)) * 8}px)`,
              }}
              data-on={i === active || undefined}
              data-done={i < active || undefined}
            />
          ))}
        </div>

        <ol className="proc-list">
          {phases.map((p, i) => (
            <li
              key={p.title}
              data-phase={i}
              data-active={i === active || undefined}
              className="proc-item rounded-card bg-ink-raised bg-(image:--grad-ink-sheen) p-6 shadow-ink-card md:p-8"
            >
              <p className="font-mono text-mono-num leading-none tracking-[-0.02em] tabular">
                <span aria-hidden>
                  {pad(p.index)}
                  <span className="text-mute">/{pad(n)}</span>
                </span>
                <span className="sr-only">
                  {homeUi.process.phaseOf(p.index, n)}
                </span>
              </p>
              <h3 className="face-h3 mt-6 text-h3 md:mt-8">{p.title}</h3>
              <p className="mt-3 max-w-[52ch] text-small text-fog">{p.body}</p>
              <ul className="mt-6 flex flex-wrap gap-2">
                {p.deliverables.map((d) => (
                  <li
                    key={d}
                    className="rounded-pill bg-ink px-3 py-1.5 text-caption text-paper shadow-ink-card"
                  >
                    {d}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>

        <div aria-hidden className="proc-ring-col">
          <svg
            viewBox="-90 -30 580 460"
            className="mx-auto w-full max-w-[560px]"
          >
            <circle
              cx={C}
              cy={C}
              r={R - 44}
              fill="none"
              className="stroke-ink-line"
              strokeWidth={1}
            />
            {arcs.map((a, i) => (
              <g key={a.key}>
                <path
                  d={a.d}
                  fill="none"
                  className="stroke-ink-line"
                  strokeWidth={16}
                />
                <path
                  ref={(el) => {
                    fills.current[i] = el;
                  }}
                  d={a.d}
                  pathLength={1}
                  fill="none"
                  className="arc-fill stroke-accent"
                  strokeWidth={16}
                  style={{ strokeDashoffset: i === 0 ? 0 : 1 }}
                />
                <path
                  d={a.d}
                  fill="none"
                  className="arc-done stroke-steel"
                  strokeWidth={16}
                  data-on={i < active || undefined}
                />
                <text
                  x={a.label[0]}
                  y={a.label[1]}
                  textAnchor={a.anchor}
                  dominantBaseline="middle"
                  className={
                    i === active
                      ? "arc-label fill-paper text-[15px] font-[560]"
                      : "arc-label fill-fog text-[15px]"
                  }
                >
                  {phases[i]!.title}
                </text>
              </g>
            ))}
            <circle
              cx={gx}
              cy={gy}
              r={22}
              fill="none"
              className="stroke-steel"
              strokeOpacity={0.35}
              strokeWidth={1.5}
            />
            <circle cx={gx} cy={gy} r={9} className="fill-steel" />
            <text
              x={lx}
              y={ly}
              textAnchor="end"
              dominantBaseline="middle"
              className="fill-steel text-[15px] font-[560]"
            >
              {homeUi.process.checkpoint}
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
}
