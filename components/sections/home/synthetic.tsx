import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { Play } from "./play";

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
            {/* Scaled up on phones (CSS) from its own corner so it stays legible when the photo shrinks. */}
            <g className="det-label" style={{ transformOrigin: `${b.x}px ${b.y}px` }}>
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
