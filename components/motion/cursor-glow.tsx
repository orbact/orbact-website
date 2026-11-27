"use client";

import { useRef, type HTMLAttributes, type PointerEvent } from "react";

/**
 * Radial glow that follows a mouse pointer on this element only (DESIGN.md §5.4). Pointer coordinates are
 * written at most once per frame as --mx/--my; the CSS pseudo moves with transform and fades with opacity.
 */
export function CursorGlow(props: HTMLAttributes<HTMLDivElement>) {
  const frame = useRef(0);
  const point = useRef({ x: 0, y: 0 });

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    point.current = { x: e.clientX - r.left, y: e.clientY - r.top };
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      el.style.setProperty("--mx", `${point.current.x}px`);
      el.style.setProperty("--my", `${point.current.y}px`);
    });
  };

  return (
    <div
      data-cursor-glow=""
      onPointerMove={onPointerMove}
      onPointerEnter={(e) => e.pointerType === "mouse" && e.currentTarget.setAttribute("data-glow-on", "")}
      onPointerLeave={(e) => e.currentTarget.removeAttribute("data-glow-on")}
      {...props}
    />
  );
}
