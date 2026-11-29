import { Fragment, type CSSProperties, type ReactNode } from "react";
import { Bot, BrainCircuit } from "lucide-react";
import { CursorGlow } from "@/components/motion/cursor-glow";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/ui/section-header";
import { SnapDots } from "@/components/ui/snap-dots";
import { images } from "@/lib/content/media";
import type { HomePage, ImageRef, Service, ServiceSlug } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import { AgentRun } from "./agent-run";
import { FlowRun } from "./flow-run";
import { Img } from "./img";
import { MergeScene } from "./merge-scene";
import { SensorScan } from "./sensor-scan";
import { homeUi } from "./strings";
import { SensorBoxes } from "./synthetic";
import "./merge.css";

const SECTION = "intro";
const tile = "flex flex-col gap-6 rounded-card p-6 md:p-8 lg:p-10";
const light = cn(tile, "bg-surface text-ink shadow-2");

function TileText({ service, tone = "light" }: { service: Service; tone?: "light" | "ink" }) {
  return (
    <div className="flex flex-col items-start gap-3">
      <h3 className="face-h3 text-h3">{service.title}</h3>
      <p className={cn("max-w-[46ch] text-small", tone === "ink" ? "text-fog" : "text-graphite")}>{service.summary}</p>
      <Button href={`/services#${service.slug}`} variant="ghost" className="mt-1">
        {homeUi.explore(service.shortTitle)}
      </Button>
    </div>
  );
}

/** One card of the statement's deck: the deck face on its back (decorative), the service tile in front. */
function DeckCard({
  k,
  slot,
  face,
  children,
}: {
  k: number;
  slot: string;
  face: "code" | ImageRef;
  children: ReactNode;
}) {
  return (
    <div className={cn("merge-card", slot)} style={{ "--k": k, "--a": Math.abs(k), "--c": k + 1 } as CSSProperties}>
      <div aria-hidden className={cn("merge-front", face === "code" && "statement-code")}>
        {face === "code" ? (
          homeUi.deckCode.map(([kind, text]) => (
            <p key={text} data-kind={kind}>
              {text}
            </p>
          ))
        ) : (
          <Img image={face} alt="" sizes="220px" className="object-cover" />
        )}
      </div>
      {children}
    </div>
  );
}

function Foundation({ service, note, className }: { service: Service; note: string; className: string }) {
  return (
    <CursorGlow
      className={cn(light, "tile-foundation gap-6 lg:flex-row lg:items-center lg:justify-between lg:py-8", className)}
    >
      <p className="face-h3 max-w-[40ch] text-[1.25rem] leading-snug md:text-h3">{note}</p>
      <div className="flex flex-col items-start gap-4 lg:items-end">
        <ul className="flex flex-wrap gap-2 lg:justify-end">
          {service.technologies.slice(0, 6).map((t) => (
            <li key={t} className="rounded-pill bg-paper px-3 py-1.5 text-caption font-[560] text-graphite">
              {t}
            </li>
          ))}
        </ul>
        <Button href={`/services#${service.slug}`} variant="ghost">
          {homeUi.explore(service.shortTitle)}
        </Button>
      </div>
    </CursorGlow>
  );
}

/**
 * The statement and the services as one section (DESIGN.md › Home). The scroll-scrubbed sentence sits under a fanned
 * deck of three cards; as the page scrolls, the deck revolves into the three service cards of the bento (Robotics,
 * Agentic AI, AI Automation) and each card opens, with the foundation row underneath. Each card is something to try:
 * aim the robot's sensor, approve the agent's reply, step through the workflow. merge.css runs the scene on CSS
 * scroll timelines (the cards ride along on wide screens, deal out of the row on phones) and merge-scene.tsx turns it on;
 * without it the markup below is the finished, still section.
 */
export function StatementServices({
  statement,
  copy,
  services,
}: {
  statement: HomePage["statement"];
  copy: HomePage["services"];
  services: Service[];
}) {
  const by = (slug: ServiceSlug) => services.find((s) => s.slug === slug);
  const robotics = by("robotics");
  const agents = by("agentic-ai");
  const automation = by("ai-automation");
  const foundation = by("custom-ai-engineering");
  const words = statement.quote.trim().split(/\s+/);
  const last = words.length - 1;

  return (
    <section id={SECTION} tabIndex={-1} className="merge focus:outline-none">
      <MergeScene target={SECTION} />
      <div className="container-site merge-inner">
        <div className="merge-statement">
          <div aria-hidden className="merge-deck">
            <div className="merge-anchor" />
          </div>
          <h2
            className="scroll-words display-face text-display max-w-[20ch]"
            style={{ "--n": words.length } as CSSProperties}
          >
            {words.map((w, i) => (
              <Fragment key={i}>
                {i === last && last > 1 && (
                  <>
                    <span aria-hidden className="statement-chip">
                      <BrainCircuit />
                    </span>{" "}
                  </>
                )}
                <span style={{ "--i": i } as CSSProperties}>{w}</span>
                {i === 0 && (
                  <>
                    {" "}
                    <span aria-hidden className="statement-chip" data-tone="accent">
                      <Bot />
                    </span>
                  </>
                )}
                {i < last ? " " : null}
              </Fragment>
            ))}
          </h2>
          <p className="text-lead max-w-[52ch] text-graphite">{statement.body}</p>
        </div>

        <div id="services" className="merge-services">
          <SectionHeader title={copy.title} intro={copy.intro} className="merge-head" />
          {/* DOM order is the phone story order: agents, automation, robotics, foundation. */}
          <div id="services-cards" className="merge-row">
            {agents && (
              <DeckCard k={0} slot="slot-agents" face={images.serviceEngineering}>
                <CursorGlow className={cn(light, "merge-back tile-agents justify-between")}>
                  <TileText service={agents} />
                  <AgentRun />
                </CursorGlow>
              </DeckCard>
            )}
            {automation && (
              <DeckCard k={1} slot="slot-automation" face={images.aboutLab}>
                <CursorGlow className={cn(light, "merge-back tile-automation justify-between")}>
                  <TileText service={automation} />
                  <FlowRun />
                </CursorGlow>
              </DeckCard>
            )}
            {robotics && (
              <DeckCard k={-1} slot="slot-robotics" face="code">
                <CursorGlow
                  data-surface="ink"
                  className={cn(
                    tile,
                    "merge-back tile-robotics group bg-ink p-2! text-paper shadow-ink-card md:p-2! lg:p-2!",
                  )}
                >
                  <SensorScan className="relative isolate min-h-64 flex-1 overflow-hidden rounded-card-sm sm:min-h-80">
                    <Img
                      image={robotics.image ?? images.serviceRobotics}
                      sizes="(min-width: 1024px) 66vw, 130vw"
                      className="object-cover transition-transform duration-600 ease-out group-hover:scale-[1.03]"
                    />
                    <SensorBoxes
                      label={homeUi.sensor.label}
                      boxes={[
                        {
                          x: 770,
                          y: 120,
                          w: 560,
                          h: 250,
                          label: homeUi.sensor.boxes[0],
                        },
                        {
                          x: 1310,
                          y: 560,
                          w: 690,
                          h: 300,
                          label: homeUi.sensor.boxes[1],
                        },
                      ]}
                    />
                    <span className="illus absolute top-4 right-4 rounded-pill bg-ink/70 px-2.5 py-1.5">
                      {homeUi.illustrative}
                    </span>
                  </SensorScan>
                  <div className="px-4 pt-2 pb-4 md:px-6 md:pb-6 lg:px-8 lg:pb-8">
                    <TileText service={robotics} tone="ink" />
                  </div>
                </CursorGlow>
              </DeckCard>
            )}
            {foundation && (
              <Foundation
                service={foundation}
                note={copy.foundationNote}
                className="merge-foundation slot-foundation"
              />
            )}
          </div>
          <SnapDots
            target="services-cards"
            count={[robotics, agents, automation, foundation].filter(Boolean).length}
            className="-mt-8"
          />
        </div>
      </div>
    </section>
  );
}
