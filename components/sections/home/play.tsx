"use client";

import { useCallback, type HTMLAttributes } from "react";

type PlayProps = HTMLAttributes<HTMLDivElement> & {
  /** Keep [data-play] once set (draw-in effects). Otherwise it is removed off-screen, so loops pause. */
  once?: boolean;
  /** Restart the CSS sequence when a mouse or pen enters (DESIGN: loops restart on hover). */
  restartOnHover?: boolean;
};

/**
 * Sets [data-play] while the element is on screen. The CSS in home.css only animates under
 * html[data-motion="full"] and [data-play], so this island is the whole runtime for the synthetic UIs.
 */
export function Play({ once, restartOnHover, onPointerEnter, ...rest }: PlayProps) {
  const observe = useCallback(
    (el: HTMLDivElement | null) => {
      if (!el) return;
      const io = new IntersectionObserver(
        ([entry]) => {
          const on = !!entry?.isIntersecting;
          if (on || !once) el.toggleAttribute("data-play", on);
          if (on && once) io.disconnect();
        },
        { rootMargin: "0px 0px -15% 0px" },
      );
      io.observe(el);
      return () => io.disconnect();
    },
    [once],
  );

  return (
    <div
      ref={observe}
      onPointerEnter={(e) => {
        onPointerEnter?.(e);
        if (!restartOnHover || e.pointerType === "touch") return;
        const el = e.currentTarget;
        el.removeAttribute("data-play");
        void el.offsetWidth; // reflow so the animations start again from their first frame
        el.setAttribute("data-play", "");
      }}
      {...rest}
    />
  );
}
