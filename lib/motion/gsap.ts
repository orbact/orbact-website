import type { gsap as Gsap } from "gsap";
import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger";

export type GsapModules = { gsap: typeof Gsap; ScrollTrigger: typeof ScrollTriggerType };

let loading: Promise<GsapModules> | undefined;
let resolveReady: (m: GsapModules) => void = () => {};

/** Resolves once something has loaded GSAP. It never triggers the load itself (MotionProvider waits on it). */
export const gsapReady = new Promise<GsapModules>((resolve) => {
  resolveReady = resolve;
});

/** Lazy GSAP + ScrollTrigger: one dynamic import for the whole app, plugin registered once. */
export function loadGsap(): Promise<GsapModules> {
  loading ??= Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([g, st]) => {
    g.gsap.registerPlugin(st.ScrollTrigger);
    const modules = { gsap: g.gsap, ScrollTrigger: st.ScrollTrigger };
    resolveReady(modules);
    return modules;
  });
  return loading;
}
