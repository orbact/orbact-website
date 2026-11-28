import type { CSSProperties } from "react";
import { Bot, BrainCircuit, CircuitBoard, Cpu, Radar, Workflow } from "lucide-react";
import { CircuitField } from "@/components/motion/circuit-field";
import { Button } from "@/components/ui/button";
import { Counter } from "@/components/ui/counter";
import { FaqList } from "@/components/ui/faq-list";
import { Marquee } from "@/components/ui/marquee";
import { SectionHeader } from "@/components/ui/section-header";
import type { Faq, HomePage } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import { AskAssistant } from "./ask-assistant";
import { homeUi } from "./strings";

// Decorative icons drifting in the band's empty right-hand corners (centre in %, drift period).
const BAND_ICONS = [
  { Icon: Bot, x: 66, y: 18, d: "6.5s" },
  { Icon: Cpu, x: 80, y: 26, d: "7.5s" },
  { Icon: Radar, x: 93, y: 16, d: "7s" },
  { Icon: Workflow, x: 93, y: 76, d: "6s" },
  { Icon: BrainCircuit, x: 79, y: 84, d: "8s" },
  { Icon: CircuitBoard, x: 64, y: 80, d: "6.8s" },
];

/** Tools we work with, on the one drenched orange band: text names only, two rows in opposite directions. */
export function Ecosystem({ copy }: { copy: HomePage["ecosystem"] }) {
  // The CMS caption opens with the heading again; show only what it adds.
  const caption = copy.caption.startsWith(copy.title) ? copy.caption.slice(copy.title.length).trim() : copy.caption;
  return (
    <section id="ecosystem" className="section-y px-3 md:px-4">
      <div className="relative isolate overflow-hidden rounded-panel bg-accent text-ink">
        {BAND_ICONS.map(({ Icon, x, y, d }) => (
          <span key={x} aria-hidden className="band-icon" style={{ left: `${x}%`, top: `${y}%`, "--d": d } as CSSProperties}>
            <Icon className="size-6" strokeWidth={1.5} />
          </span>
        ))}
        <div className="container-site flex flex-col gap-10 py-20 md:gap-14 md:py-28">
          <SectionHeader title={copy.title} align="start" />
          <div className="flex flex-col gap-4 md:gap-6">
            {copy.rows.map((row, i) => (
              <Marquee key={row.join()} items={row} reverse={i % 2 === 1} duration={i % 2 ? 52 : 44} itemClassName="text-ink! xl:text-ink! hover:text-surface!" />
            ))}
          </div>
          <p className="text-small text-ink">{caption}</p>
        </div>
      </div>
    </section>
  );
}

/** Document-backed facts as a fanned deck (the reference's fanned trio): the first card carries the orange. */
export function Facts({ copy }: { copy: HomePage["facts"] }) {
  const mid = (copy.items.length - 1) / 2;
  return (
    <section id="by-design" className="section-y">
      <div className="container-site flex flex-col gap-12 md:gap-16">
        <SectionHeader title={copy.title} align="center" />
        <ul className="facts-fan grid gap-4 sm:grid-cols-2 lg:flex lg:gap-0">
          {copy.items.map((f, k) => (
            <li
              key={f.label}
              className="fact-card"
              data-lead={k === 0 || undefined}
              style={{ "--rot": `${(k - mid) * 3}deg`, "--lift": `${Math.abs(k - mid) * 14}px`, zIndex: copy.items.length - Math.abs(Math.round(k - mid)) } as CSSProperties}
            >
              <p className="font-mono text-mono-num leading-none font-medium tracking-[-0.02em]">
                <Counter value={f.value} suffix={f.suffix} />
              </p>
              <p className="mt-auto text-body font-[620]">{f.label}</p>
              <p className={cn("text-small", k === 0 ? "text-ink" : "text-graphite")}>{f.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function HomeFaq({ copy, faqs }: { copy: HomePage["faq"]; faqs: Faq[] }) {
  if (!faqs.length) return null;
  return (
    <section id="faq" className="section-y">
      <div className="container-site grid gap-10 lg:grid-cols-12 lg:gap-6">
        <div className="lg:sticky lg:top-[calc(var(--nav-h)+40px)] lg:col-span-4 lg:self-start">
          <SectionHeader title={copy.title} align="start" />
        </div>
        <FaqList items={faqs} className="lg:col-span-7 lg:col-start-6" />
      </div>
    </section>
  );
}

/** The close: a black project card (circuit field behind) and a white card for the assistant. */
export function HomeCta({ copy }: { copy: HomePage["cta"] }) {
  return (
    <section aria-label={copy.title} className="container-site pb-(--section-y)">
      <div className="grid gap-4 lg:grid-cols-[1.45fr_1fr]">
        <div data-surface="ink" className="relative isolate flex min-h-[26rem] flex-col justify-end gap-6 overflow-hidden rounded-panel bg-ink p-8 text-surface md:p-12">
          <div aria-hidden className="absolute inset-0 -z-1 opacity-30 [mask-image:linear-gradient(160deg,black,transparent_70%)]">
            <CircuitField />
          </div>
          <h2 className="display-face text-display max-w-[14ch]">{copy.title}</h2>
          <p className="text-lead max-w-[40ch] text-fog">{copy.body}</p>
          <div className="flex flex-wrap gap-3">
            <Button href={copy.primary.href} magnetic arrow className="bg-accent! text-ink!">
              {copy.primary.label}
            </Button>
            <Button href={copy.secondary.href} variant="secondary">
              {copy.secondary.label}
            </Button>
          </div>
        </div>
        <div className="flex min-h-[20rem] flex-col justify-between gap-8 rounded-panel bg-surface p-8 shadow-2 md:p-12">
          <span aria-hidden className="grid size-14 place-items-center rounded-pill bg-ink text-accent">
            <Bot className="size-6" strokeWidth={1.5} />
          </span>
          <div className="flex flex-col items-start gap-4">
            <p className="face-h2 text-h2 max-w-[14ch]">{homeUi.cta.askTitle}</p>
            <AskAssistant label={homeUi.cta.ask} />
          </div>
        </div>
      </div>
    </section>
  );
}
