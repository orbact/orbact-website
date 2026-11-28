import { Button } from "@/components/ui/button";
import { Tag } from "@/components/ui/tag";
import type { HomePage, ProcessPhase } from "@/lib/content/types";
import { pagesUi } from "./strings";

const pad = (n: number) => String(n).padStart(2, "0");

/** Compact, non-pinned six-phase strip linking to Home's pinned "How we work" (DESIGN.md §7 Services, step 5). */
export function ProcessStrip({ phases, process }: { phases: ProcessPhase[]; process: HomePage["process"] }) {
  const total = pad(phases.length);
  return (
    <section aria-labelledby="process-title" data-surface="ink" className="mx-3 rounded-panel bg-ink text-paper md:mx-4">
      <div className="container-site section-y">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <div className="flex max-w-[40rem] flex-col items-start gap-5">
            <Tag tone="ink">{process.tag}</Tag>
            <h2 id="process-title" className="face-h2 text-h2">
              {process.title}
            </h2>
          </div>
          <Button href="/#process" variant="ghost">
            {pagesUi.common.processLink}
          </Button>
        </div>
        <ol className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-card bg-ink-line md:grid-cols-3 lg:mt-16 lg:grid-cols-6">
          {phases.map((p) => (
            <li key={p.index} className="flex flex-col gap-6 bg-ink-raised p-5 md:p-6">
              <span className="font-mono text-h3 leading-none tabular">
                {pad(p.index)}
                <span className="text-mute">/{total}</span>
              </span>
              <span className="flex flex-col gap-1.5">
                <span className="face-h3 text-lead">{p.title}</span>
                <span className="text-caption text-fog">{p.deliverables[0]}</span>
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-8 max-w-[60ch] text-small text-fog">{process.rule}</p>
      </div>
    </section>
  );
}
