"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { ui } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * Phones only: a long list shows its first three items and a "Show all" toggle (CSS hides the rest below 768px, so
 * wider screens render the full list unchanged and never see the button).
 */
export function MobileMore({ total, children }: { total: number; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div id={id} className="mobile-more" data-open={open || undefined}>
      {children}
      {total > 3 && (
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)} className="mobile-more-toggle press md:hidden">
          {open ? ui.more.less : ui.more.all(total)}
          <ChevronDown aria-hidden className={cn("size-4 transition-transform duration-(--dur-ui)", open && "rotate-180")} />
        </button>
      )}
    </div>
  );
}
