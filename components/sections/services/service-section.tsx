import { Check } from "lucide-react";
import { Parallax } from "@/components/motion/parallax";
import { Card } from "@/components/ui/card";
import { SmartImage } from "@/components/ui/smart-image";
import { VideoLoop } from "@/components/ui/video-loop";
import type { Service, VideoRef } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import { ServiceInstrument } from "./service-instrument";
import { MobileTabBar, MobileTabs } from "@/components/ui/mobile-tabs";
import { SnapDots } from "@/components/ui/snap-dots";
import { pagesUi } from "./strings";

const t = pagesUi.services;
// Each layer plays its own run of the hero console; the foundation layer runs a terminal-only build.
const MODE = { physical: "robotics", reasoning: "agents", flow: "automation", foundation: "engineering" } as const;

/** Lead capability spans two columns so the 3-col grid always closes its rows (never an even template grid). */
function span(i: number, n: number) {
  const rem = n % 3;
  if (rem === 0) return "";
  if (i === 0) return "lg:col-span-2";
  return rem === 1 && i === n - 1 ? "lg:col-span-2" : "";
}

/**
 * One service (DESIGN.md): tagline, H2, intro, its live instrument (with the service's footage or photo as a
 * monochrome inset), capabilities (cards, or a list on alternate sections), outcomes and callout. Tools live in the
 * page's orange band.
 * Robotics is the page's one committed ink slab; the other layers alternate paper and sunk bands.
 */
export function ServiceSection({ service, index, video }: { service: Service; index: number; video?: VideoRef }) {
  const ink = service.layer === "physical";
  const sunk = !ink && index % 2 === 0;
  const flip = index % 2 === 1;
  const headingId = `${service.slug}-title`;
  const muted = ink ? "text-fog" : "text-graphite";
  const media = video ?? service.video;

  return (
    <section
      id={service.slug}
      tabIndex={-1}
      aria-labelledby={headingId}
      data-surface={ink ? "ink" : undefined}
      className={cn(
        "outline-none",
        ink && "mx-3 rounded-panel bg-ink bg-(image:--grad-ink-sheen) text-paper md:mx-4",
        sunk && "mx-3 rounded-panel bg-paper-sunk md:mx-4",
      )}
    >
      <div className="container-site section-y">
        <MobileTabs id={`${service.slug}-more`} labels={[t.overview, t.demo, t.capabilities, t.outcomes]}>
        <div className="grid grid-cols-1 items-center gap-10 max-md:gap-5 lg:grid-cols-12 lg:gap-6">
          <div className={cn("flex flex-col items-start gap-5 lg:col-span-6", flip && "lg:order-2 lg:col-start-7")}>
            <h2 id={headingId} className="face-h2 text-h2">
              {service.title}
            </h2>
            <p className="face-h3 text-lead">{service.tagline}</p>
            <MobileTabBar className="self-stretch" />
            <p id={`${service.slug}-more-0`} data-mtab="0" className={cn("max-w-[60ch]", muted)}>
              {service.intro}
            </p>
          </div>

          <div className={cn("svc-media relative lg:col-span-6", flip ? "lg:order-1 lg:col-start-1" : "lg:col-start-7")}>
            <div id={`${service.slug}-more-1`} data-mtab="1">
              <ServiceInstrument mode={MODE[service.layer]} title={service.title} checkpoint={service.callout.title} />
            </div>
            {(media || service.image) && (
              // The service's own footage or photo as a small inset on the instrument's lower corner, nearest layer.
              <div data-mtab="0">
              <Parallax
                speed={1.12}
                className={cn(
                  "relative z-10 mt-3 ml-auto w-[58%] sm:absolute sm:-right-4 sm:-bottom-10 sm:mt-0 sm:w-[40%] max-md:static max-md:ml-0 max-md:w-full",
                  // Reversed layout: the copy column is on the right, so the overhang stays inside the column gap.
                  flip ? "lg:-right-3" : "lg:-right-8",
                )}
              >
                <div className="relative aspect-4/3 overflow-hidden rounded-card-sm bg-ink shadow-3 max-md:aspect-video">
                  {media ? (
                    <VideoLoop video={media} className="size-full" />
                  ) : service.image ? (
                    <SmartImage image={service.image} fill sizes="(min-width: 1024px) 20vw, (min-width: 768px) 60vw, 100vw" className="object-cover" />
                  ) : null}
                </div>
              </Parallax>
              </div>
            )}
          </div>
        </div>

        <div id={`${service.slug}-more-2`} data-mtab="2" className="mt-16 flex flex-col gap-6 md:mt-20">
          <h3 className={cn("text-small font-[560] max-md:sr-only", muted)}>{t.capabilities}</h3>
          {index % 2 === 1 ? (
            // Alternate sections read as a dense list, so the page is not four identical card grids.
            <dl id={`${service.slug}-caps`} className="cap-row cap-row-list border-t border-line">
              {service.capabilities.map((c) => (
                <div key={c.title} className="grid gap-2 border-b border-line py-5 lg:grid-cols-12 lg:gap-6">
                  <dt className="face-h3 text-lead lg:col-span-4">{c.title}</dt>
                  <dd className={cn("max-w-[60ch] text-small lg:col-span-7 lg:col-start-6", muted)}>{c.body}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <ul id={`${service.slug}-caps`} className="cap-row grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {service.capabilities.map((c, i) => (
                <li key={c.title} className={cn("flex", span(i, service.capabilities.length))}>
                  <Card glow tone={ink ? "dark" : "light"} className="flex w-full flex-col gap-3">
                    <h4 className="face-h3 text-lead">{c.title}</h4>
                    <p className={cn("text-small", muted)}>{c.body}</p>
                  </Card>
                </li>
              ))}
            </ul>
          )}
          <SnapDots target={`${service.slug}-caps`} count={service.capabilities.length} className="-mt-2" />
        </div>

        <div id={`${service.slug}-more-3`} data-mtab="3" className="out-row swipe-row mt-16 grid gap-12 md:mt-20 lg:grid-cols-12 lg:gap-6">
          <div className="flex flex-col gap-6 lg:col-span-6">
            <h3 className={cn("text-small font-[560] max-md:sr-only", muted)}>{t.outcomes}</h3>
            <ul className="flex flex-col gap-4">
              {service.outcomes.map((o) => (
                <li key={o} className="flex items-start gap-3">
                  <span
                    aria-hidden
                    className={cn(
                      "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full",
                      ink ? "bg-steel text-ink" : "bg-steel/60 text-steel-ink",
                    )}
                  >
                    <Check className="size-3.5" strokeWidth={2.25} />
                  </span>
                  <span>{o}</span>
                </li>
              ))}
            </ul>
            <p className={cn("text-caption", muted)}>{t.resultsNote}</p>
          </div>

          <div className="flex flex-col gap-10 lg:col-span-5 lg:col-start-8">
            <aside
              aria-label={service.callout.title}
              data-surface={ink ? undefined : "ink"}
              className={cn(
                "relative overflow-hidden rounded-card p-6 md:p-8",
                ink ? "bg-steel text-ink" : "bg-ink bg-(image:--grad-ink-sheen) text-paper shadow-ink-card",
              )}
            >
              <h4 className="face-h3 text-h3">{service.callout.title}</h4>
              <p className={cn("mt-3 text-small", ink ? "text-ink/80" : "text-fog")}>{service.callout.body}</p>
            </aside>
          </div>
        </div>
        <div data-mtab="3" className="md:hidden">
          <SnapDots target={`${service.slug}-more-3`} count={2} className="mt-0" />
        </div>
        </MobileTabs>
      </div>
    </section>
  );
}
