/**
 * Motion level (DESIGN.md). <html data-motion="full|reduced"> and data-power="low" are the single
 * source of truth for CSS and JS. The layout inlines applyMotionAttrs() so it runs before first paint.
 */
export type MotionLevel = "full" | "reduced";

export const MOTION_STORAGE_KEY = "orbact-motion";

/**
 * Self-contained on purpose: it is serialised with toString() into the nonce'd <head> script,
 * so it must not reference anything outside its own body.
 */
export function applyMotionAttrs() {
  const d = document.documentElement;
  const n = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  const mq = (q: string) => window.matchMedia(q).matches;
  let stored = null;
  try {
    stored = localStorage.getItem("orbact-motion");
  } catch {}
  const saveData = !!(n.connection && n.connection.saveData);
  const reduced = stored === "reduced" || mq("(prefers-reduced-motion: reduce)") || saveData;
  // Only genuinely weak or data-constrained devices: 4-core / 4GB laptops are ordinary and keep the heavy tier.
  // Phones are not low power by screen size alone: they get the loops too, with lighter video files (media.ts).
  const low =
    saveData ||
    mq("(prefers-reduced-data: reduce)") ||
    (n.deviceMemory !== undefined && n.deviceMemory <= 2) ||
    (n.hardwareConcurrency !== undefined && n.hardwareConcurrency <= 2);
  d.classList.add("js");
  d.setAttribute("data-motion", reduced ? "reduced" : "full");
  if (low) d.setAttribute("data-power", "low");
  else d.removeAttribute("data-power");
}

export const motionScript = `(${applyMotionAttrs.toString()})()`;

export function getMotionLevel(): MotionLevel {
  return document.documentElement.dataset.motion === "reduced" ? "reduced" : "full";
}

export function isLowPower(): boolean {
  return document.documentElement.dataset.power === "low";
}

/** True when the OS or Save-Data forces reduced motion, so the site toggle cannot turn it back on. */
export function isMotionForced(): boolean {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches || !!c?.saveData;
}

export function setMotionPreference(level: MotionLevel) {
  try {
    localStorage.setItem(MOTION_STORAGE_KEY, level);
  } catch {}
  applyMotionAttrs();
}

/** Calls back when the level or power attributes change (site toggle or OS setting). */
export function subscribeMotion(callback: () => void): () => void {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-motion", "data-power"],
  });
  const os = window.matchMedia("(prefers-reduced-motion: reduce)");
  const onOs = () => applyMotionAttrs();
  os.addEventListener("change", onOs);
  return () => {
    observer.disconnect();
    os.removeEventListener("change", onOs);
  };
}
