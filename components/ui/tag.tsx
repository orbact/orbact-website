import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Pill label with a rose dot (DESIGN.md §5.3). Replaces eyebrow labels. Use tone="ink" on dark surfaces. */
export function Tag({ children, tone = "light", className }: { children: ReactNode; tone?: "light" | "ink"; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-pill px-3 py-1.5 text-caption font-medium",
        tone === "ink" ? "bg-ink-raised text-fog shadow-ink-card" : "bg-surface text-ink shadow-1",
        className,
      )}
    >
      <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-accent" />
      {children}
    </span>
  );
}
