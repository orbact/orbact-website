import type { CSSProperties } from "react";
import { Bot, BrainCircuit, CircuitBoard, Cpu, FlaskConical, Radar, ScanSearch, Workflow, Wrench } from "lucide-react";
import { CircuitField } from "@/components/motion/circuit-field";
import { BandParallax } from "@/components/motion/band-parallax";
import { Button } from "@/components/ui/button";
import { FaqList } from "@/components/ui/faq-list";
import { Marquee } from "@/components/ui/marquee";
import { SectionHeader } from "@/components/ui/section-header";
import { SnapDots } from "@/components/ui/snap-dots";
import { TOOL_LOGOS } from "@/lib/content/tool-logos";
import type { Faq, HomePage } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import { AskAssistant } from "./ask-assistant";
import { homeUi } from "./strings";
import "./home.css";

// Decorative icons drifting in the band's empty right-hand corners (centre in %, drift period).
const BAND_ICONS = [
  { Icon: Bot, x: 66, y: 18, d: "6.5s" },
  { Icon: Cpu, x: 80, y: 26, d: "7.5s" },
  { Icon: Radar, x: 93, y: 16, d: "7s" },
  { Icon: Workflow, x: 93, y: 76, d: "6s" },
  { Icon: BrainCircuit, x: 79, y: 84, d: "8s" },
  { Icon: CircuitBoard, x: 64, y: 80, d: "6.8s" },
];

// Tool marks floating in the same corners when the band lists tools, each on a white disc in its own brand colour.
// depth sets how far each disc follows the pointer.
const LOGO_DISCS = [
  { name: "ROS 2", x: 66, y: 18, d: "6.5s", depth: 0.6 },
  { name: "Python", x: 80, y: 26, d: "7.5s", depth: 1 },
  { name: "Raspberry Pi", x: 93, y: 16, d: "7s", depth: 0.8 },
  { name: "n8n", x: 93, y: 76, d: "6s", depth: 0.7 },
  { name: "OpenCV", x: 79, y: 84, d: "8s", depth: 1 },
  { name: "Arduino", x: 64, y: 80, d: "6.8s", depth: 0.5 },
];

/** Tools we work with, on the one drenched orange band: names with their marks, two rows in opposite directions. */
/** Also About's "Who we serve" band (industries), hence `id`; an empty caption is left out. `logos` turns on the tool marks. */
export function Ecosystem({ copy, id = "ecosystem", logos = false }: { copy: HomePage["ecosystem"]; id?: string; logos?: boolean }) {
  // The CMS caption opens with the heading again; show only what it adds.
  const caption = copy.caption.startsWith(copy.title) ? copy.caption.slice(copy.title.length).trim() : copy.caption;
  // The lower discs sit beside the caption; a band without one keeps only the upper cluster, clear of the rows.
  const icons = caption ? BAND_ICONS : BAND_ICONS.filter((b) => b.y < 50);
  const discs = (caption ? LOGO_DISCS : LOGO_DISCS.filter((b) => b.y < 50)).flatMap((b) => {
    const logo = TOOL_LOGOS[b.name];
    return logo ? [{ ...b, logo }] : [];
  });
  return (
    <section id={id} className="section-y px-3 md:px-4">
      <div className="relative isolate overflow-hidden rounded-panel bg-accent text-ink">
        {logos ? (
          <>
            <BandParallax />
            {discs.map(({ name, logo, x, y, d, depth }) => (
              <span
                key={name}
                aria-hidden
                className="band-icon band-logo"
                data-name={logo.title}
                style={{ left: `${x}%`, top: `${y}%`, "--d": d, "--depth": depth, color: logo.hex } as CSSProperties}
              >
                <svg viewBox="0 0 24 24" className="size-7 fill-current" focusable="false">
                  <path d={logo.path} />
                </svg>
              </span>
            ))}
          </>
        ) : (
          icons.map(({ Icon, x, y, d }) => (
            <span key={x} aria-hidden className="band-icon" style={{ left: `${x}%`, top: `${y}%`, "--d": d } as CSSProperties}>
              <Icon className="size-6" strokeWidth={1.5} />
            </span>
          ))
        )}
        <div className="container-site flex flex-col gap-10 py-20 md:gap-14 md:py-28">
          <SectionHeader title={copy.title} align="start" />
          <div className="flex flex-col gap-4 md:gap-6">
            {copy.rows.map((row, i) => (
              <Marquee
                key={row.join()}
                items={row}
                reverse={i % 2 === 1}
                duration={i % 2 ? 52 : 44}
                logos={logos ? TOOL_LOGOS : undefined}
                itemClassName="text-ink! xl:text-ink! hover:text-surface!"
              />
            ))}
          </div>
          {caption && <p className="text-small text-ink">{caption}</p>}
        </div>
      </div>
    </section>
  );
}

// One line icon per engagement model, in CMS order: discovery, prototype, build.
const MODEL_ICONS = [ScanSearch, FlaskConical, Wrench];

/** Engagement models as a straight trio (the reference's pricing trio, without prices): the middle card carries the orange. */
export function Models({ copy }: { copy: HomePage["models"] }) {
  const mid = (copy.items.length - 1) / 2;
  return (
    <section id="ways-to-work" className="section-y">
      <div className="container-site flex flex-col gap-12 md:gap-16">
        <SectionHeader title={copy.title} align="center" />
        <ol id="ways-cards" className="models-fan grid gap-4 md:grid-cols-3 lg:flex lg:gap-6">
          {copy.items.map((m, k) => {
            const lead = k === Math.round(mid);
            return (
              <li
                key={m.title}
                className="model-card"
                data-lead={lead || undefined}
                style={{ zIndex: lead ? 2 : 1 } as CSSProperties}
              >
                {(() => {
                  const Icon = MODEL_ICONS[k] ?? Wrench;
                  return (
                    <span aria-hidden className={cn("grid size-11 place-items-center rounded-pill", lead ? "bg-ink text-accent" : "bg-paper text-ink")}>
                      <Icon className="size-5" strokeWidth={1.5} />
                    </span>
                  );
                })()}
                <h3 className="face-h3 mt-auto text-h3">{m.title}</h3>
                <p className={cn("text-small", lead ? "text-ink" : "text-graphite")}>{m.body}</p>
              </li>
            );
          })}
        </ol>
        <SnapDots target="ways-cards" count={copy.items.length} className="-mt-8" />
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
export function HomeCta({ copy, className }: { copy: HomePage["cta"]; className?: string }) {
  return (
    <section aria-label={copy.title} className={cn("container-site pb-(--section-y)", className)}>
      <div className="grid gap-4 lg:grid-cols-[1.45fr_1fr]">
        <div data-surface="ink" className="relative isolate flex min-h-[26rem] flex-col justify-end gap-6 overflow-hidden rounded-panel bg-ink p-8 text-surface max-md:min-h-0 max-md:gap-5 max-md:p-6 md:p-12">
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
        <div className="flex min-h-[20rem] flex-col justify-between gap-8 rounded-panel bg-surface p-8 shadow-2 max-md:min-h-0 max-md:flex-row max-md:items-center max-md:gap-5 max-md:p-6 md:p-12">
          <span aria-hidden className="grid size-14 place-items-center rounded-pill bg-ink text-accent max-md:shrink-0">
            <Bot className="size-6" strokeWidth={1.5} />
          </span>
          <div className="flex flex-col items-start gap-4">
            <p className="face-h2 text-h2 max-w-[14ch] max-md:text-h3">{homeUi.cta.askTitle}</p>
            <AskAssistant label={homeUi.cta.ask} />
          </div>
        </div>
      </div>
    </section>
  );
}
