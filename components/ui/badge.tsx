import type { WorkStatus } from "@/lib/content/types";
import { ui } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Work status badge (DESIGN.md §5.7). Mandatory on seeded Concept/Sample entries. */
export function Badge({ status, className }: { status: WorkStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-pill px-3 py-1 text-caption font-[560]",
        status === "client" ? "bg-steel text-ink" : "bg-ink text-paper",
        className,
      )}
    >
      {ui.badge[status]}
    </span>
  );
}
