import type { Service, ServicesPage } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import { MobileTabBar, MobileTabs } from "@/components/ui/mobile-tabs";
import { ConnectPin } from "./connect-pin";
import { pagesUi } from "./strings";

const t = pagesUi.services;
const pad = (n: number) => String(n).padStart(2, "0");

function Connector({ id, className }: { id: string; className?: string }) {
  return (
    <span aria-hidden className={cn("relative mx-auto block h-10 w-0.5 rounded-full bg-line", className)}>
      <span data-connector={id} className="layer-connector absolute inset-0 rounded-full bg-accent" />
    </span>
  );
}

function LayerCard({ service, step, layer, dark }: { service: Service; step: number; layer: number; dark?: boolean }) {
  return (
    <div
      data-layer={layer}
      className={cn(
        "flex items-center gap-5 rounded-card-sm px-5 py-4 md:px-6",
        dark ? "bg-ink bg-(image:--grad-ink-sheen) text-paper shadow-ink-card" : "bg-surface shadow-2",
      )}
    >
      <span className={cn("font-mono text-caption tabular", dark ? "text-fog" : "text-graphite")}>{pad(step)}</span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="face-h3 text-lead">{service.shortTitle}</span>
        <span className={cn("text-small", dark ? "text-fog" : "text-graphite")}>{t.layers[service.layer]}</span>
      </span>
      <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full", dark ? "bg-accent" : "bg-ink")} />
    </div>
  );
}

/**
 * "How they connect" (DESIGN.md): the example chain beside a layer diagram, Robotics on top of Agents on top
 * of Automation on the engineering foundation, with the gap between deciding and acting marked as the human checkpoint.
 */
export function ConnectSection({ connect, services }: { connect: ServicesPage["connect"]; services: Service[] }) {
  const by = (layer: Service["layer"]) => services.find((s) => s.layer === layer);
  const flow = by("flow");
  const reasoning = by("reasoning");
  const physical = by("physical");
  const foundation = by("foundation");
  if (!flow || !reasoning || !physical) return null;

  return (
    <section aria-labelledby="connect-title" className="container-site section-y">
      <ConnectPin>
        <MobileTabs id="connect-more" labels={t.connectTabs} className="w-full">
        <div className="grid w-full items-center gap-12 max-md:gap-5 lg:grid-cols-12 lg:gap-6">
          <div className="flex flex-col items-start gap-6 lg:col-span-5">
            <h2 id="connect-title" className="face-h2 text-h2">
              {connect.title}
            </h2>
            <MobileTabBar className="self-stretch" />
            <p id="connect-more-0" data-mtab="0" className="max-w-[56ch] text-graphite">
              {connect.body}
            </p>
            <ol data-mtab="0" className="mt-2 flex w-full flex-col gap-3">
              {connect.example.map((s, i) => (
                <li key={s} data-step={i + 1} className="flex items-start gap-4 border-t border-line pt-3">
                  <span className="font-mono text-caption text-graphite tabular">{pad(i + 1)}</span>
                  <span className="text-body">{s}</span>
                </li>
              ))}
            </ol>
          </div>

          <div id="connect-more-1" data-mtab="1" role="img" aria-label={t.diagramLabel} className="flex flex-col lg:col-span-6 lg:col-start-7">
            <LayerCard service={physical} step={3} layer={3} dark />
            <Connector id="2b" />
            {/* The gap in the line: the node sits on the axis, its label hangs to the right. */}
            <div data-checkpoint className="relative h-10">
              <span className="checkpoint-node absolute top-1/2 left-1/2 size-3 -translate-1/2 rounded-full bg-steel" />
              <span className="absolute top-1/2 left-[calc(50%+1.25rem)] -translate-y-1/2 rounded-pill bg-steel px-3 py-1 text-caption font-[560] whitespace-nowrap text-ink">
                {t.checkpoint}
              </span>
            </div>
            <Connector id="2a" />
            <LayerCard service={reasoning} step={2} layer={2} />
            <Connector id="1" />
            <LayerCard service={flow} step={1} layer={1} />
            {foundation && (
              <div
                data-layer={0}
                className="mt-4 flex items-center justify-between gap-4 rounded-pill border border-dashed border-mute/60 px-5 py-3 text-small"
              >
                <span className="font-[560]">{foundation.title}</span>
                <span className="hidden text-graphite sm:inline">{foundation.tagline}</span>
              </div>
            )}
          </div>
        </div>
        </MobileTabs>
      </ConnectPin>
    </section>
  );
}
