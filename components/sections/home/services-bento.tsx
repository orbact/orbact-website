import { CursorGlow } from "@/components/motion/cursor-glow";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/ui/section-header";
import { SnapDots } from "@/components/ui/snap-dots";
import { images } from "@/lib/content/media";
import type { HomePage, Service, ServiceSlug } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import { Img } from "./img";
import { homeUi } from "./strings";
import { AgentLog, FlowGraph, SensorBoxes } from "./synthetic";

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

/** Three core services as one system (DESIGN.md): irregular 12-col bento + a foundation strip. */
export function ServicesBento({ copy, services }: { copy: HomePage["services"]; services: Service[] }) {
  const by = (slug: ServiceSlug) => services.find((s) => s.slug === slug);
  const robotics = by("robotics");
  const agents = by("agentic-ai");
  const automation = by("ai-automation");
  const foundation = by("custom-ai-engineering");

  return (
    <section id="services" className="section-y">
      <div className="container-site flex flex-col gap-12 max-md:gap-6 md:gap-16">
        <SectionHeader tag={copy.tag} title={copy.title} intro={copy.intro} />

        {/* DOM order is the phone swipe order: robotics leads, then agents, automation, foundation. Desktop placement is set in home.css. */}
        <div id="services-cards" className="bento">
          {robotics && (
            <CursorGlow data-surface="ink" className={cn(tile, "tile-robotics group bg-ink p-2! text-paper shadow-ink-card md:p-2! lg:p-2!")}>
              <div className="relative isolate min-h-64 flex-1 overflow-hidden rounded-card-sm sm:min-h-80">
                <Img
                  image={robotics.image ?? images.serviceRobotics}
                  sizes="(min-width: 1024px) 66vw, 130vw"
                  className="object-cover transition-transform duration-600 ease-out group-hover:scale-[1.03]"
                />
                <SensorBoxes
                  label={homeUi.sensor.label}
                  boxes={[
                    // Framed on the camera head itself (it reaches the photo's top edge, so its label sits below).
                    { x: 760, y: 16, w: 570, h: 250, label: homeUi.sensor.boxes[0], labelAt: "below" },
                    { x: 1310, y: 560, w: 690, h: 300, label: homeUi.sensor.boxes[1] },
                  ]}
                />
              </div>
              <div className="px-4 pt-2 pb-4 md:px-6 md:pb-6 lg:px-8 lg:pb-8">
                <TileText service={robotics} tone="ink" />
              </div>
            </CursorGlow>
          )}
          {agents && (
            <CursorGlow className={cn(light, "tile-agents justify-between")}>
              <TileText service={agents} />
              <AgentLog />
            </CursorGlow>
          )}
          {automation && (
            <CursorGlow className={cn(light, "tile-automation justify-between")}>
              <TileText service={automation} />
              <FlowGraph />
            </CursorGlow>
          )}
          {foundation && (
            <CursorGlow className={cn(light, "tile-foundation gap-6 lg:flex-row lg:items-center lg:justify-between lg:py-8")}>
              <p className="face-h3 max-w-[40ch] text-[1.25rem] leading-snug md:text-h3">{copy.foundationNote}</p>
              <div className="flex flex-col items-start gap-4 lg:items-end">
                <ul className="flex flex-wrap gap-2 lg:justify-end">
                  {foundation.technologies.slice(0, 6).map((t) => (
                    <li key={t} className="rounded-pill bg-paper px-3 py-1.5 text-caption font-[560] text-graphite">
                      {t}
                    </li>
                  ))}
                </ul>
                <Button href={`/services#${foundation.slug}`} variant="ghost">
                  {homeUi.explore(foundation.shortTitle)}
                </Button>
              </div>
            </CursorGlow>
          )}
        </div>
        <SnapDots target="services-cards" count={[robotics, agents, automation, foundation].filter(Boolean).length} className="-mt-2" />
      </div>
    </section>
  );
}
