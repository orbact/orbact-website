"use client";

import { useRef, useState } from "react";
import { FlaskConical, Gauge, Hammer, PenTool, Rocket, Search, type LucideIcon } from "lucide-react";
import type { ProcessPhase } from "@/lib/content/types";
import {
  useGsapEffect,
  useHeavyMotion,
  useMediaQuery,
} from "@/lib/motion/hooks";
import { SnapDots } from "@/components/ui/snap-dots";
import { cn } from "@/lib/utils";
import { homeUi } from "./strings";

const pad = (n: number) => String(n).padStart(2, "0");

// One small line icon per phase (Discover, Design, Build, Test, Deploy, Optimize), so the six cards are told apart at a glance.
const PHASE_ICONS: LucideIcon[] = [Search, PenTool, Hammer, FlaskConical, Rocket, Gauge];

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
 * "How we work" (DESIGN.md). ≥1024 with heavy motion: GSAP pins the stage for 6 × 70vh; scroll progress
 * drives the arc fills and the active phase cross-fades. Otherwise all six phases show at
 * once: a swipeable row on phones and tablets, a 3x2 grid on desktop.
 */
export function ProcessStage({ phases, coda }: { phases: ProcessPhase[]; coda?: { head: string; rest: string } }) {
  const heavy = useHeavyMotion();
  const desktop = useMediaQuery("(min-width: 1024px)");
  const pin = heavy && desktop;
  const n = phases.length;
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const fills = useRef<(SVGPathElement | null)[]>([]);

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
      // No snap: ScrollTrigger snapping tweens the native scroll while Lenis animates its own target, so the two
      // fight. The phases still step with scroll progress.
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
        {/* Focusable: on phones the list scrolls sideways and holds no controls. */}
        <ol id="process-phases" tabIndex={0} aria-label={homeUi.process.listLabel} className="proc-list">
          {phases.map((p, i) => (
            <li
              key={p.title}
              data-phase={i}
              data-active={i === active || undefined}
              className="proc-item rounded-card bg-ink-raised bg-(image:--grad-ink-sheen) p-5 shadow-ink-card md:p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <p className="font-mono text-mono-num leading-none tracking-[-0.02em] tabular">
                  <span aria-hidden>{pad(p.index)}</span>
                  <span className="sr-only">
                    {homeUi.process.phaseOf(p.index, n)}
                  </span>
                </p>
                {(() => {
                  const Icon = PHASE_ICONS[i];
                  return Icon ? (
                    <Icon
                      aria-hidden
                      className={cn("size-6 shrink-0 transition-colors duration-(--dur-ui) md:size-7", pin && i === active ? "text-accent" : "text-fog")}
                      strokeWidth={1.25}
                    />
                  ) : null;
                })()}
              </div>
              <h3 className="face-h3 mt-4 text-h3 md:mt-5">{p.title}</h3>
              <p className="mt-3 max-w-[52ch] text-small text-fog">{p.body}</p>
              <ul className="mt-4 flex flex-wrap gap-2">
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
          {coda && (
            // Phones: the rule closes the row as its last card; the block under the row is hidden there.
            <li className="proc-coda md:hidden">
              <p className="face-h3 text-h3">{coda.head}</p>
              {coda.rest && <p className="mt-3 text-small">{coda.rest}</p>}
            </li>
          )}
        </ol>
        <SnapDots target="process-phases" count={n + (coda ? 1 : 0)} />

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
