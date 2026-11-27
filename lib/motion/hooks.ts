import { useCallback, useEffect, useSyncExternalStore, type RefObject } from "react";
import { loadGsap, type GsapModules } from "./gsap";
import { getMotionLevel, isLowPower, isMotionForced, subscribeMotion, type MotionLevel } from "./level";

/** Client-only hooks. Server snapshots assume "no motion yet" so SSR markup never depends on them. */

export function useMotionLevel(): MotionLevel {
  return useSyncExternalStore(subscribeMotion, getMotionLevel, () => "full");
}

/** Heavy tier (Lenis, scrubs, parallax, video): full motion and not low power. */
export function useHeavyMotion(): boolean {
  return useSyncExternalStore(
    subscribeMotion,
    () => getMotionLevel() === "full" && !isLowPower(),
    () => false,
  );
}

export function useMotionForced(): boolean {
  return useSyncExternalStore(subscribeMotion, isMotionForced, () => false);
}

export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (cb: () => void) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}

/**
 * Runs a GSAP setup once the element is within one viewport (DESIGN.md §6.1), inside a gsap.context
 * that is reverted on unmount or when `enabled` flips off.
 */
export function useGsapEffect(
  ref: RefObject<HTMLElement | null>,
  enabled: boolean,
  setup: (modules: GsapModules, el: HTMLElement) => void,
) {
  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;
    let dead = false;
    let ctx: { revert: () => void } | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        loadGsap().then((m) => {
          if (dead) return;
          ctx = m.gsap.context(() => setup(m, el));
        });
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(el);
    return () => {
      dead = true;
      io.disconnect();
      ctx?.revert();
    };
    // setup is intentionally excluded: effects re-init only when the motion gate changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);
}
