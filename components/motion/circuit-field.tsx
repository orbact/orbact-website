"use client";

import { useEffect, useRef } from "react";
import { useMotionLevel } from "@/lib/motion/hooks";
import { cn } from "@/lib/utils";

const GAP = 28; // grid pitch in CSS px
const SIGNALS = 7;
const TAIL = 14; // grid steps a signal's trail keeps

type Signal = { x: number; y: number; dx: number; dy: number; trail: [number, number][]; wait: number };

/** Reads a token from the computed style so the canvas follows the design tokens. */
const token = (el: Element, name: string) => getComputedStyle(el).getPropertyValue(name).trim();

/**
 * A light dot grid with a few orange signals tracing right-angle paths across it, like traces on a board. Decorative
 * (aria-hidden), drawn on a canvas that pauses off screen; reduced motion draws the grid once (or, with `settled`, one
 * frozen frame with full trails) and nothing moves.
 * Callers mask it so it stays clear of text.
 */
export function CircuitField({ className, settled }: { className?: string; /** Under reduced motion, hold a frame with full trails (only where no text sits over the field). */ settled?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useMotionLevel() === "reduced";

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dotColor = token(canvas, "--color-line") || "#e2e2e2";
    const accent = token(canvas, "--color-accent") || "#ff5c00";
    let w = 0;
    let h = 0;
    let cols = 0;
    let rows = 0;
    let signals: Signal[] = [];
    let raf = 0;
    let last = 0;

    const spawn = (): Signal => {
      const horizontal = Math.random() < 0.5;
      const dir = Math.random() < 0.5 ? -1 : 1;
      return {
        x: Math.floor(Math.random() * cols),
        y: Math.floor(Math.random() * rows),
        dx: horizontal ? dir : 0,
        dy: horizontal ? 0 : dir,
        trail: [],
        wait: Math.floor(Math.random() * 40),
      };
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = dotColor;
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) ctx.fillRect(i * GAP - 1, j * GAP - 1, 2, 2);
      ctx.lineCap = "round";
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.5;
      for (const s of signals) {
        for (let k = 1; k < s.trail.length; k++) {
          const [x0, y0] = s.trail[k - 1]!;
          const [x1, y1] = s.trail[k]!;
          ctx.globalAlpha = (k / s.trail.length) * 0.75;
          ctx.beginPath();
          ctx.moveTo(x0 * GAP, y0 * GAP);
          ctx.lineTo(x1 * GAP, y1 * GAP);
          ctx.stroke();
        }
        const head = s.trail[s.trail.length - 1];
        if (head) {
          ctx.globalAlpha = 1;
          ctx.fillStyle = accent;
          ctx.fillRect(head[0] * GAP - 2, head[1] * GAP - 2, 4, 4);
        }
      }
      ctx.globalAlpha = 1;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / GAP) + 1;
      rows = Math.ceil(h / GAP) + 1;
      signals = Array.from({ length: SIGNALS }, spawn);
      // Reduced motion: a settled field advances once to full trails and holds that frame; others draw the grid only.
      if (reduced && settled) {
        for (const s of signals) s.wait = 0;
        for (let k = 0; k < TAIL; k++) step();
      }
      draw();
    };

    const step = () => {
      for (const [i, s] of signals.entries()) {
        if (s.wait > 0) {
          s.wait--;
          continue;
        }
        // Mostly straight with the odd right-angle turn: routed traces rather than a random walk.
        if (Math.random() < 0.18) [s.dx, s.dy] = Math.random() < 0.5 ? [s.dy, s.dx] : [-s.dy, -s.dx];
        s.x += s.dx;
        s.y += s.dy;
        s.trail.push([s.x, s.y]);
        if (s.trail.length > TAIL) s.trail.shift();
        if (s.x < -2 || s.y < -2 || s.x > cols + 2 || s.y > rows + 2) signals[i] = spawn();
      }
    };

    const frame = (t: number) => {
      if (t - last > 90) {
        last = t;
        step();
        draw();
      }
      raf = requestAnimationFrame(frame);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e?.isIntersecting && !reduced) raf = requestAnimationFrame(frame);
    });
    io.observe(canvas);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [reduced, settled]);

  return <canvas ref={ref} aria-hidden className={cn("pointer-events-none absolute inset-0 h-full w-full", className)} />;
}

/** Full-bleed circuit field behind a page hero (the hero section must be `relative isolate`). */
export function PageField() {
  return (
    <div aria-hidden className="page-field">
      <CircuitField />
    </div>
  );
}
