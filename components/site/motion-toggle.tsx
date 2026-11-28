"use client";

import { useId } from "react";
import { ui } from "@/lib/i18n";
import { useMotionForced, useMotionLevel } from "@/lib/motion/hooks";
import { setMotionPreference } from "@/lib/motion/level";

/** Site-level "Reduce motion" switch (DESIGN.md §6.6, WCAG 2.2.2). Persists to localStorage and updates live. */
export function MotionToggle() {
  const hintId = useId();
  const reduced = useMotionLevel() === "reduced";
  const forced = useMotionForced();
  return (
    <label className="inline-flex cursor-pointer items-center gap-3 text-small text-fog">
      {ui.motion.label}
      <button
        type="button"
        role="switch"
        aria-checked={reduced}
        aria-disabled={forced || undefined}
        aria-describedby={forced ? hintId : undefined}
        onClick={() => !forced && setMotionPreference(reduced ? "full" : "reduced")}
        className="group relative inline-flex h-6 w-10 shrink-0 items-center rounded-pill bg-ink-raised p-0.5 shadow-ink-card transition-colors duration-(--dur-ui) aria-checked:bg-steel aria-disabled:opacity-60"
      >
        <span className="size-5 rounded-full bg-paper transition-transform duration-(--dur-ui) ease-out group-aria-checked:translate-x-4 group-aria-checked:bg-ink" />
      </button>
      {forced && (
        <span id={hintId} className="sr-only">
          {ui.motion.forced}
        </span>
      )}
    </label>
  );
}
