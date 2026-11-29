"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { ui } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Tabs = { id: string; labels: readonly string[]; active: number; setActive: (i: number) => void };
const TabsContext = createContext<Tabs | null>(null);

/**
 * Phones only: shows one panel at a time. Panels are any descendants marked `data-mtab="{i}"` (the first of each
 * carries `id="{id}-{i}"`), so a section can keep its desktop layout and still fit one phone screen. Place
 * `MobileTabBar` where the switch should sit; from 768px the bar is hidden and every panel renders as before.
 */
export function MobileTabs({ id, labels, className, children }: { id: string; labels: readonly string[]; className?: string; children: ReactNode }) {
  const [active, setActive] = useState(0);
  return (
    <TabsContext.Provider value={{ id, labels, active, setActive }}>
      <div className={cn("mobile-tabs", className)} data-active={active}>
        {children}
      </div>
    </TabsContext.Provider>
  );
}

export function MobileTabBar({ className }: { className?: string }) {
  const tabs = useContext(TabsContext);
  if (!tabs) return null;
  return (
    <div role="group" aria-label={ui.tabs.label} className={cn("mobile-tabs-bar md:hidden", className)}>
      {tabs.labels.map((label, i) => (
        <button
          key={label}
          type="button"
          aria-pressed={i === tabs.active}
          aria-controls={`${tabs.id}-${i}`}
          onClick={() => tabs.setActive(i)}
          className="mobile-tab press"
        >
          {label}
        </button>
      ))}
    </div>
  );
}
