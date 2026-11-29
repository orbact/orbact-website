"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ScanSearch } from "lucide-react";
import { cn } from "@/lib/utils";
import { homeUi } from "./strings";

/**
 * The robotics photo as a sensor you can aim: a reticle follows the pointer (or lands where you tap) and locks onto
 * the detection box under it, and the readout names what it is tracking. Scan steps through the detections for
 * keyboard and touch. The photo and its boxes stay as they are; only the reticle and the lock are added.
 */
export function SensorScan({ className, children }: { className?: string; children: ReactNode }) {
  const t = homeUi.scan;
  const root = useRef<HTMLDivElement>(null);
  const turn = useRef(-1);
  const [aim, setAim] = useState<{ x: number; y: number } | null>(null);
  const [lock, setLock] = useState<string | null>(null);

  const boxes = () => [...(root.current?.querySelectorAll<SVGRectElement>(".det-box") ?? [])];
  const mark = (hit: number) => {
    const all = boxes();
    all.forEach((b, k) => b.parentElement?.toggleAttribute("data-lock", k === hit));
    root.current?.toggleAttribute("data-locking", hit >= 0);
    setLock(hit >= 0 ? (all[hit]?.parentElement?.querySelector("text")?.textContent ?? null) : null);
  };
  const aimAt = (x: number, y: number) => {
    const r = root.current?.getBoundingClientRect();
    if (!r) return;
    setAim({
      x: ((x - r.left) / r.width) * 100,
      y: ((y - r.top) / r.height) * 100,
    });
    mark(
      boxes().findIndex((b) => {
        const q = b.getBoundingClientRect();
        return x >= q.left && x <= q.right && y >= q.top && y <= q.bottom;
      }),
    );
  };
  const scan = () => {
    const all = boxes();
    if (!all.length) return;
    turn.current = (turn.current + 1) % all.length;
    const q = all[turn.current]!.getBoundingClientRect();
    aimAt(q.left + q.width / 2, q.top + q.height / 2);
  };

  return (
    <div
      ref={root}
      className={cn("scan", className)}
      onPointerMove={(e) => e.pointerType === "mouse" && aimAt(e.clientX, e.clientY)}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return;
        setAim(null);
        mark(-1);
      }}
      onPointerUp={(e) => e.pointerType !== "mouse" && aimAt(e.clientX, e.clientY)}
    >
      {children}
      <span
        aria-hidden
        className="scan-reticle"
        data-on={aim ? "" : undefined}
        data-lock={lock ? "" : undefined}
        style={aim ? ({ "--x": aim.x, "--y": aim.y } as CSSProperties) : undefined}
      />
      <div className="scan-bar">
        <button type="button" onClick={scan} aria-label={t.button} className="scan-btn press">
          <ScanSearch aria-hidden className="size-4" strokeWidth={1.75} />
          {t.scan}
        </button>
        <p aria-live="polite" className="scan-readout">
          {lock ? t.tracking(lock) : t.idle}
        </p>
      </div>
    </div>
  );
}
