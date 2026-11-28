import { Check } from "lucide-react";
import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { Play } from "./play";
import { homeUi } from "./strings";

const i = (n: number) => ({ "--i": n }) as CSSProperties;

type Box = { x: number; y: number; w: number; h: number; label: string };

/**
 * Detection boxes over a 2400×1500 photo. preserveAspectRatio "slice" mirrors object-fit: cover, so the boxes
 * stay on the hardware at any crop. Boxes draw in once on view (stroke-dashoffset); static under reduced motion.
 */
export function SensorBoxes({ boxes, label, className }: { boxes: Box[]; label: string; className?: string }) {
  return (
    <Play once className={cn("sensor pointer-events-none absolute inset-0", className)}>
      <svg viewBox="0 0 2400 1500" preserveAspectRatio="xMidYMid slice" role="img" aria-label={label} className="size-full">
        {boxes.map((b, n) => (
          <g key={b.label} style={i(n)}>
            <rect
              className="det-box stroke-accent"
              x={b.x}
              y={b.y}
              width={b.w}
              height={b.h}
              rx={18}
              pathLength={1}
              fill="none"
              vectorEffect="non-scaling-stroke"
              style={{ strokeWidth: 2 }}
            />
            <g className="det-label">
              <rect x={b.x} y={b.y - 80} width={b.label.length * 26 + 52} height={64} rx={32} className="fill-ink" />
              <text x={b.x + 26} y={b.y - 37} className="fill-paper font-mono" fontSize={34}>
                {b.label}
              </text>
            </g>
          </g>
        ))}
      </svg>
    </Play>
  );
}

/** Synthetic agent run (§5.5): tool-call rows tick in, ending on "Awaiting approval" with a mint chip. */
export function AgentLog() {
  const t = homeUi.agentRun;
  return (
    <Play
      restartOnHover
      role="img"
      aria-label={t.label}
      className="agent-log flex flex-col gap-2.5 rounded-card-sm bg-paper-sunk p-4 font-mono text-[0.75rem] leading-tight md:p-5"
    >
      <div aria-hidden className="mb-1 flex items-center justify-between text-graphite">
        <span>{t.title}</span>
        <span className="illus">{homeUi.illustrative}</span>
      </div>
      {t.rows.map((row, n) => (
        <div key={row.tool} aria-hidden className="log-row" style={i(n)}>
          <Check className="size-4 text-steel-ink" strokeWidth={2} />
          <span className="truncate text-graphite">{row.tool}</span>
          <span className="truncate text-ink">{row.result}</span>
        </div>
      ))}
      <div aria-hidden className="log-wait mt-1 rounded-pill bg-surface py-2 pr-2 pl-1 shadow-1" style={i(t.rows.length)}>
        <span className="wait-dot" />
        <span className="truncate font-sans text-[0.8125rem] font-[560] text-ink">{t.awaiting}</span>
        <span className="rounded-pill bg-steel px-2.5 py-1 font-sans text-[0.75rem] font-[560] text-ink">{t.chip}</span>
      </div>
    </Play>
  );
}

const NODES = [
  { x: 16, y: 16 },
  { x: 264, y: 16 },
  { x: 264, y: 98 },
  { x: 16, y: 98 },
];

/** Synthetic workflow (§5.5): four nodes in a loop, a pulse travelling the edges, the review node in mint. */
export function FlowGraph() {
  const t = homeUi.flow;
  return (
    <Play className="flow rounded-card-sm bg-paper-sunk p-4 md:p-5">
      <svg viewBox="0 0 400 150" role="img" aria-label={t.label} className="w-full">
        <g className="stroke-line" strokeWidth={1.5} fill="none">
          <path d="M136 34H264" />
          <path d="M324 52V98" />
          <path d="M264 116H136" />
        </g>
        <g className="fill-graphite" aria-hidden>
          <path d="M258 30l7 4-7 4z" />
          <path d="M320 92l4 7 4-7z" />
          <path d="M142 112l-7 4 7 4z" />
        </g>
        <circle className="flow-pulse fill-accent" r={5} cx={0} cy={0} />
        {NODES.map((n, k) => {
          const review = k === 2;
          return (
            <g key={t.nodes[k]}>
              {review && (
                <rect className="flow-review-glow fill-none stroke-steel-ink" x={n.x - 5} y={n.y - 5} width={130} height={46} rx={23} strokeWidth={1.5} />
              )}
              <rect
                x={n.x}
                y={n.y}
                width={120}
                height={36}
                rx={18}
                strokeWidth={1}
                className={review ? "fill-steel stroke-steel" : "fill-surface stroke-line"}
              />
              <text x={n.x + 60} y={n.y + 23} textAnchor="middle" className="fill-ink text-[13px] font-[560]">
                {t.nodes[k]}
              </text>
            </g>
          );
        })}
      </svg>
      <p aria-hidden className="illus mt-2 text-right">
        {homeUi.illustrative}
      </p>
    </Play>
  );
}
