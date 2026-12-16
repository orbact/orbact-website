import { SectionHeader } from "@/components/ui/section-header";
import type { HomePage, ProcessPhase } from "@/lib/content/types";
import { InkGlow } from "./ink-glow";
import { ProcessStage } from "./process-stage";
import "./home.css";

/** "How we work": ink slab with a notch tab, the six phases, and the rule callout (DESIGN.md Home 5). */
export function Process({ copy, phases }: { copy: HomePage["process"]; phases: ProcessPhase[] }) {
  // The rule's first sentence carries the weight; the rest is its explanation.
  const at = copy.rule.indexOf(". ");
  const [ruleHead, ruleRest] = at > 0 ? [copy.rule.slice(0, at + 1), copy.rule.slice(at + 2)] : [copy.rule, ""];

  return (
    <section id="process" tabIndex={-1} data-surface="ink" className="slab isolate mt-(--section-y) focus:outline-none">
      <InkGlow />
      <div className="container-site flex flex-col gap-12 py-(--section-y) max-md:gap-6 md:gap-16">
        <SectionHeader tone="ink" title={copy.title} intro={copy.intro} />
        <ProcessStage phases={phases} coda={{ head: ruleHead, rest: ruleRest }} />
        <div className="grid gap-6 border-t border-ink-line pt-10 max-md:hidden lg:grid-cols-12 lg:pt-14">
          <p className="face-h2 text-h2 lg:col-span-7">{ruleHead}</p>
          {ruleRest && <p className="text-lead max-w-[46ch] text-fog lg:col-span-5 lg:pt-3">{ruleRest}</p>}
        </div>
      </div>
    </section>
  );
}
