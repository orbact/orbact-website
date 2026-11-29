"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { homeUi } from "./strings";

const NODES = [
  { x: 16, y: 16 },
  { x: 264, y: 16 },
  { x: 264, y: 98 },
  { x: 16, y: 98 },
];
const REVIEW = 2;

/**
 * Illustrative workflow that runs itself (Orders → Inventory → Review → Report): a dot steps along the loop, the
 * active step lights up and the caption says what happens there. Tapping a step stops the run on it. The run only
 * advances on screen and under full motion.
 */
export function FlowRun() {
  const t = homeUi.flow;
  const [step, setStep] = useState(0);
  const [held, setHeld] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (held || !el) return;
    let visible = false;
    const io = new IntersectionObserver(([e]) => (visible = !!e?.isIntersecting), { rootMargin: "0px 0px -15% 0px" });
    io.observe(el);
    const timer = window.setInterval(() => {
      if (visible && document.documentElement.dataset.motion !== "reduced") setStep((s) => (s + 1) % NODES.length);
    }, 1700);
    return () => {
      window.clearInterval(timer);
      io.disconnect();
    };
  }, [held]);

  const dot = NODES[step]!;
  return (
    <div ref={box} role="group" aria-label={t.label} className="flow-run flex min-h-0 flex-col gap-2 border-t border-line pt-4">
      <div className="relative">
        <svg viewBox="0 0 400 150" aria-hidden className="w-full">
          <g className="stroke-line" strokeWidth={1.5} fill="none">
            <path d="M136 34H264" />
            <path d="M324 52V98" />
            <path d="M264 116H136" />
          </g>
          <g className="fill-graphite">
            <path d="M258 30l7 4-7 4z" />
            <path d="M320 92l4 7 4-7z" />
            <path d="M142 112l-7 4 7 4z" />
          </g>
          {NODES.map((n, k) => (
            <rect
              key={t.nodes[k]}
              x={n.x}
              y={n.y}
              width={120}
              height={36}
              rx={18}
              data-on={k === step || undefined}
              className={cn("flow-node", k === REVIEW ? "fill-steel stroke-steel" : "fill-surface stroke-line")}
            />
          ))}
          <circle
            className="flow-dot fill-accent"
            r={6}
            style={{ transform: `translate(${dot.x + 60}px, ${dot.y + 18}px)` }}
          />
        </svg>
        {NODES.map((n, k) => (
          <button
            key={t.nodes[k]}
            type="button"
            aria-pressed={k === step}
            onClick={() => {
              setStep(k);
              setHeld(true);
            }}
            className="flow-step"
            style={{ left: `${n.x / 4}%`, top: `${n.y / 1.5}%` }}
          >
            {t.nodes[k]}
          </button>
        ))}
      </div>
      <p className="flex items-baseline justify-between gap-3 text-caption" aria-live={held ? "polite" : "off"}>
        <span className="text-graphite">
          <span className="font-[560] text-ink">{t.nodes[step]}</span> · {t.steps[step]}
        </span>
        <span aria-hidden className="illus shrink-0">
          {homeUi.illustrative}
        </span>
      </p>
    </div>
  );
}
