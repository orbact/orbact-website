import { ClipReveal } from "@/components/motion/reveal";
import { Parallax } from "@/components/motion/parallax";
import { Button } from "@/components/ui/button";
import { VideoLoop } from "@/components/ui/video-loop";
import { videos } from "@/lib/content/media";
import type { HomePage } from "@/lib/content/types";
import { Img } from "./img";
import { homeUi } from "./strings";

/**
 * Robotics: the ink slab with the page's orange field. Two layers: one full-bleed loop (or the CMS photo when no
 * loop exists) at parallax 0.85, graded to monochrome so orange stays the only colour, and the sensor UI card at 1.12.
 */
export function Robotics({ copy }: { copy: HomePage["robotics"] }) {
  const t = homeUi.sensor;
  const video = copy.video ?? videos.roboticsLoop;
  return (
    <section id="robotics" data-surface="ink" className="slab mt-(--section-y)">
      {/* The orange field, at section scale. */}
      <div
        aria-hidden
        className="absolute inset-0 rounded-[inherit] bg-[radial-gradient(55%_65%_at_78%_52%,color-mix(in_srgb,var(--color-accent)_38%,transparent),transparent_72%),radial-gradient(40%_40%_at_10%_100%,color-mix(in_srgb,var(--color-accent-soft)_16%,transparent),transparent_70%)]"
      />

      <div className="container-site relative grid gap-12 py-(--section-y) lg:grid-cols-12 lg:items-center lg:gap-6">
        <div className="flex flex-col items-start gap-6 lg:col-span-5">
          <h2 className="display-face text-display">{copy.title}</h2>
          <p className="text-lead max-w-[44ch] text-fog">{copy.body}</p>
          <ul className="mt-2 flex w-full flex-col">
            {copy.points.map((p) => (
              <li key={p.title} className="grid grid-cols-[14px_1fr] gap-x-3 border-t border-ink-line py-4 last:border-b">
                <span aria-hidden className="mt-2 size-1.5 rounded-full bg-accent" />
                <div>
                  <h3 className="text-small font-[560] text-paper">{p.title}</h3>
                  <p className="mt-1 text-small text-fog">{p.body}</p>
                </div>
              </li>
            ))}
          </ul>
          <Button href={copy.cta.href} variant="ghost" className="mt-2">
            {copy.cta.label}
          </Button>
        </div>

        <div className="relative lg:col-span-7">
          <ClipReveal className="relative aspect-[4/5] rounded-card sm:aspect-[5/4]">
            <div className="absolute inset-0">
              {/* One full-bleed layer, oversized so the parallax never shows an edge. */}
              <Parallax speed={0.85} className="media-mono absolute -inset-y-20 inset-x-0">
                {video ? (
                  <VideoLoop video={video} className="size-full" />
                ) : (
                  <Img image={copy.image} sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
                )}
                <div aria-hidden className="absolute inset-0 bg-linear-to-br from-accent/40 via-ink/25 to-ink/80" />
              </Parallax>
            </div>
          </ClipReveal>

          {/* Overlay: the sensor UI card, nearest layer. */}
          <Parallax
            speed={1.12}
            className="relative z-10 mx-4 -mt-24 sm:absolute sm:bottom-6 sm:left-6 sm:mx-0 sm:mt-0 sm:w-[min(320px,60%)]"
          >
            <div aria-hidden className="flex flex-col gap-3 rounded-card-sm bg-ink-raised bg-(image:--grad-ink-sheen) p-5 shadow-ink-card">
              <div className="flex items-center justify-between">
                <span className="text-small font-[560] text-paper">{t.title}</span>
                <span className="illus">{homeUi.illustrative}</span>
              </div>
              <dl className="flex flex-col gap-2 font-mono text-[0.75rem]">
                {t.readout.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 border-t border-ink-line pt-2">
                    <dt className="text-fog">{k}</dt>
                    <dd className="text-paper">{v}</dd>
                  </div>
                ))}
              </dl>
              <span className="inline-flex items-center gap-2 self-start rounded-pill bg-steel px-3 py-1.5 text-caption font-[560] text-ink">
                <span className="size-1.5 rounded-full bg-steel-ink" />
                {t.override}
              </span>
            </div>
          </Parallax>
        </div>
      </div>
    </section>
  );
}
