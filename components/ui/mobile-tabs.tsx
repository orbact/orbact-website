"use client";

import { useState, type ReactNode } from "react";
import { ui } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * Phones only: a segmented switch that shows one of the following panels at a time (children marked
 * `id="{id}-{i}" data-mtab="{i}"`). From 768px the switch is hidden and every panel renders as before.
 */
export function MobileTabs({ id, labels, className, children }: { id: string; labels: string[]; className?: string; children: ReactNode }) {
  const [active, setActive] = useState(0);
  return (
    <div className={cn("mobile-tabs", className)} data-active={active}>
      <div role="group" aria-label={ui.tabs.label} className="mobile-tabs-bar md:hidden">
        {labels.map((label, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={i === active}
            aria-controls={`${id}-${i}`}
            onClick={() => setActive(i)}
            className="mobile-tab press"
          >
            {label}
          </button>
        ))}
      </div>
      {children}
    </div>
  );
}
