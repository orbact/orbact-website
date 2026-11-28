"use client";

import { useCallback, useEffect, useState, type ComponentType } from "react";
import { useHeavyMotion } from "@/lib/motion/hooks";

type RingComponent = ComponentType<{ onFail: () => void }>;

/**
 * Gate for the live WebGL ring (DESIGN.md §6.7). It loads the shader chunk only after window load, in an idle
 * callback, and only on full motion without low power or Save-Data, with a fine pointer at ≥1024px and WebGL2.
 * Everyone else keeps the pre-rendered still, which is always painted first.
 */
export function HeroRing() {
  const heavy = useHeavyMotion();
  const [Ring, setRing] = useState<RingComponent | null>(null);
  const fail = useCallback(() => setRing(null), []);

  useEffect(() => {
    if (!heavy) return;
    if (!window.matchMedia("(pointer: fine) and (min-width: 1024px)").matches) return;
    if (!("WebGL2RenderingContext" in window)) return;
    let dead = false;
    let idle = 0;
    const load = () => {
      const idleCb = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
      idle = idleCb(() => {
        import("@/components/webgl/orbit-ring").then((m) => !dead && setRing(() => m.OrbitRing));
      });
    };
    if (document.readyState === "complete") load();
    else window.addEventListener("load", load, { once: true });
    return () => {
      dead = true;
      window.removeEventListener("load", load);
      (window.cancelIdleCallback ?? window.clearTimeout)(idle);
      setRing(null);
    };
  }, [heavy]);

  return Ring ? <Ring onFail={fail} /> : null;
}
