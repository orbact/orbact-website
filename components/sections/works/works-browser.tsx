"use client";

import { useDeferredValue, useState, ViewTransition, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { SnapDots } from "@/components/ui/snap-dots";
import { cn } from "@/lib/utils";
import { pagesUi } from "../services/strings";
import { ALL, matchesFilters, type Filters } from "./filters";

const t = pagesUi.works;

type Option = { value: string; label: string };
export type WorkItem = { slug: string; services: string[]; industry: string; card: ReactNode };
const matches = matchesFilters;

/** One facet as native radios styled as pills (DESIGN.md): arrow keys, labels and counts come for free. */
function Facet({
  name,
  legend,
  options,
  value,
  count,
  onChange,
}: {
  name: string;
  legend: string;
  options: Option[];
  value: string;
  count: (v: string) => number;
  onChange: (v: string) => void;
}) {
  return (
    <fieldset className="flex min-w-0 flex-col gap-3">
      <legend className="mb-3 text-small font-[560] text-graphite">{legend}</legend>
      <div className="flex flex-wrap gap-2 max-md:-mx-(--gutter) max-md:flex-nowrap max-md:overflow-x-auto max-md:px-(--gutter) max-md:[scrollbar-width:none]">
        {[{ value: ALL, label: t.all }, ...options].map((o) => (
          <label key={o.value} className="relative max-md:shrink-0">
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="peer sr-only"
            />
            <span
              className={cn(
                "press flex h-11 cursor-pointer items-center gap-2 rounded-pill bg-surface pr-3 pl-4 text-small font-[560] text-ink shadow-1 transition-colors duration-(--dur-hover) select-none",
                "peer-checked:bg-ink peer-checked:text-paper peer-checked:shadow-btn-ink",
                "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent-ink in-data-[surface=ink]:peer-focus-visible:outline-steel",
              )}
            >
              {o.label}
              <span className="min-w-5 rounded-pill bg-paper-sunk px-1.5 text-center font-mono text-caption text-graphite tabular">
                {count(o.value)}
              </span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/**
 * Works filters + grid (client island). State starts from the server's ?service=&industry= and is written back
 * with history.replaceState; result changes cross-fade through <ViewTransition> (none under reduced motion, via CSS).
 */
export function WorksBrowser({
  items,
  services,
  industries,
  initial,
}: {
  items: WorkItem[];
  services: Option[];
  industries: Option[];
  initial: Filters;
}) {
  const [filters, setFilters] = useState<Filters>(initial);
  // Radios follow the click at once; the grid follows the deferred value, which is what triggers the ViewTransition.
  const applied = useDeferredValue(filters);
  const shown = items.filter((w) => matches(w, applied));

  const update = (next: Filters) => {
    setFilters(next);
    const params = new URLSearchParams(window.location.search);
    for (const key of ["service", "industry"] as const) {
      if (next[key] === ALL) params.delete(key);
      else params.set(key, next[key]);
    }
    const qs = params.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  };

  return (
    <div className="flex flex-col gap-10 md:gap-14">
      <div role="group" aria-label={t.filtersLabel} className="flex flex-col gap-6 border-y border-line py-6 lg:flex-row lg:gap-12">
        <Facet
          name="service"
          legend={t.service}
          options={services}
          value={filters.service}
          count={(v) => items.filter((w) => matches(w, { ...filters, service: v })).length}
          onChange={(service) => update({ ...filters, service })}
        />
        <Facet
          name="industry"
          legend={t.industry}
          options={industries}
          value={filters.industry}
          count={(v) => items.filter((w) => matches(w, { ...filters, industry: v })).length}
          onChange={(industry) => update({ ...filters, industry })}
        />
      </div>

      <p role="status" className="-mt-4 text-small text-graphite md:-mt-8">
        {t.results(shown.length, items.length)}
      </p>

      <ViewTransition update="auto" default="none">
        <div>
          {shown.length ? (
            <>
            <ul id="works-list" className="works-row swipe-row grid gap-x-6 gap-y-14 lg:grid-cols-2">
              {shown.map((w, i) => (
                // An odd last card takes the whole row, so no row is left half empty.
                <li key={w.slug} className={cn("@container", shown.length % 2 === 1 && i === shown.length - 1 && "lg:col-span-2")}>
                  {w.card}
                </li>
              ))}
            </ul>
            <SnapDots key={shown.map((w) => w.slug).join()} target="works-list" count={shown.length} className="mt-4" />
            </>
          ) : (
            <div className="flex flex-col items-start gap-4 rounded-card bg-paper-sunk p-8 md:p-12">
              <h2 className="face-h3 text-h3">{t.emptyTitle}</h2>
              <p className="max-w-[52ch] text-graphite">{t.emptyBody}</p>
              <Button variant="secondary" onClick={() => update({ service: ALL, industry: ALL })}>
                {t.clear}
              </Button>
            </div>
          )}
        </div>
      </ViewTransition>
    </div>
  );
}
