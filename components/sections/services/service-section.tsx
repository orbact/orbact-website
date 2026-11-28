import { Check } from "lucide-react";
import { ClipReveal } from "@/components/motion/reveal";
import { RING_PATH } from "@/components/site/logo";
import { Card } from "@/components/ui/card";
import { SmartImage } from "@/components/ui/smart-image";
import { Tag } from "@/components/ui/tag";
import { VideoLoop } from "@/components/ui/video-loop";
import type { Service, VideoRef } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import { pagesUi } from "./strings";

const t = pagesUi.services;

/** Lead capability spans two columns so the 3-col grid always closes its rows (never an even template grid). */
function span(i: number, n: number) {
  const rem = n % 3;
  if (rem === 0) return "";
  if (i === 0) return "lg:col-span-2";
  return rem === 1 && i === n - 1 ? "lg:col-span-2" : "";
}

/**
 * One service (DESIGN.md §7 Services): tagline, H2, intro, capabilities, tools, outcomes, callout and media.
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
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-6">
          <div className={cn("flex flex-col items-start gap-5 lg:col-span-6", flip && "lg:order-2 lg:col-start-7")}>
            <Tag tone={ink ? "ink" : "light"}>{service.shortTitle}</Tag>
            <h2 id={headingId} className="face-h2 text-h2">
              {service.title}
            </h2>
            <p className="face-h3 text-lead">{service.tagline}</p>
            <p className={cn("max-w-[60ch]", muted)}>{service.intro}</p>
          </div>

          <div className={cn("relative lg:col-span-6", flip ? "lg:order-1 lg:col-start-1" : "lg:col-start-7")}>
            <ClipReveal className="relative aspect-4/3 rounded-card lg:aspect-5/4">
              {media ? (
                <VideoLoop video={media} control className="size-full" />
              ) : service.image ? (
                <SmartImage
                  image={service.image}
                  fill
                  sizes="(min-width: 1024px) 45vw, 100vw"
                  className="object-cover"
                />
              ) : null}
            </ClipReveal>
            {/* The callout's name pinned on the picture: the human checkpoint stays visible (PRODUCT.md principle 2). */}
            <span className="pointer-events-none absolute top-4 left-4 inline-flex items-center gap-2 rounded-pill bg-steel px-3 py-1.5 text-caption font-[560] text-ink shadow-1">
              <span aria-hidden className="size-1.5 rounded-full bg-steel-ink" />
              {service.callout.title}
            </span>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-6 md:mt-20">
          <h3 className={cn("text-small font-[560]", muted)}>{t.capabilities}</h3>
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {service.capabilities.map((c, i) => (
              <li key={c.title} className={cn("flex", span(i, service.capabilities.length))}>
                <Card glow tone={ink ? "dark" : "light"} className="flex w-full flex-col gap-3">
                  <h4 className="face-h3 text-lead">{c.title}</h4>
                  <p className={cn("text-small", muted)}>{c.body}</p>
                </Card>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-16 grid gap-12 md:mt-20 lg:grid-cols-12 lg:gap-6">
          <div className="flex flex-col gap-6 lg:col-span-6">
            <h3 className={cn("text-small font-[560]", muted)}>{t.outcomes}</h3>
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
            <div className="flex flex-col gap-5">
              <h3 className={cn("text-small font-[560]", muted)}>{t.tools}</h3>
              <ul className="flex flex-wrap gap-2">
                {service.technologies.map((tech) => (
                  <li
                    key={tech}
                    className={cn(
                      "rounded-pill border px-3 py-1.5 font-mono text-caption",
                      ink ? "border-ink-line bg-ink-raised text-fog" : "border-line bg-surface text-graphite",
                    )}
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            </div>

            <aside
              aria-label={service.callout.title}
              data-surface={ink ? undefined : "ink"}
              className={cn(
                "relative overflow-hidden rounded-card p-6 md:p-8",
                ink ? "bg-steel text-ink" : "bg-ink bg-(image:--grad-ink-sheen) text-paper shadow-ink-card",
              )}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 200 200"
                className={cn("absolute -top-10 -right-10 size-40", ink ? "text-ink/10" : "text-steel/15")}
              >
                <path d={RING_PATH} fill="currentColor" />
              </svg>
              <h4 className="face-h3 text-h3">{service.callout.title}</h4>
              <p className={cn("mt-3 text-small", ink ? "text-ink/80" : "text-fog")}>{service.callout.body}</p>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
