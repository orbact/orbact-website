import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Raycast-style keycap. Adapts to ink surfaces automatically. */
export function Keycap({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        "inline-flex h-6 min-w-6 items-center justify-center rounded-key border border-line bg-surface px-1.5 font-mono text-caption leading-none text-graphite shadow-1",
        "in-data-[surface=ink]:border-ink-line in-data-[surface=ink]:bg-ink-raised in-data-[surface=ink]:text-fog in-data-[surface=ink]:shadow-ink-card",
        className,
      )}
    >
      {children}
    </kbd>
  );
}
