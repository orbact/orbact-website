"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Opens the command palette (built separately; it listens for this window event). */
export function PaletteTrigger({ children, label, className }: { children: ReactNode; label?: string; className?: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-keyshortcuts="Meta+K Control+K"
      onClick={() => window.dispatchEvent(new CustomEvent("orbact:open-palette"))}
      className={cn("press items-center gap-2 rounded-pill", className)}
    >
      {children}
    </button>
  );
}
