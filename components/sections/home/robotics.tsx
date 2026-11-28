import { ClipReveal } from "@/components/motion/reveal";
import { Parallax } from "@/components/motion/parallax";
import { Button } from "@/components/ui/button";
import { VideoLoop } from "@/components/ui/video-loop";
import { images } from "@/lib/content/media";
import type { HomePage } from "@/lib/content/types";
import { Img } from "./img";
import { homeUi } from "./strings";
import { SensorBoxes } from "./synthetic";

/**
 * Robotics (DESIGN.md §7 Home 6): the ink slab with the page's committed rose field. A layered stage:
 * the footage (or the backdrop photo when no loop is set) at 0.85, the hardware at 1, the sensor UI at 1.12.
 */
export function Robotics({ copy }: { copy: HomePage["robotics"] }) {
  const t = homeUi.sensor;
  return (
    <section id="robotics" data-surface="ink" className="slab mt-(--section-y)">
      <span className="notch-tab">
        <span aria-hidden className="size-1.5 rounded-full bg-accent" />
        {copy.tag}
      </span>
      {/* Committed rose field, at section scale. */}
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
              {/* Backdrop: footage, oversized so the parallax never shows an edge. */}
              <Parallax speed={0.85} className="absolute -inset-y-20 inset-x-0">
                {copy.video ? (
                  <VideoLoop video={copy.video} className="size-full" />
                ) : (
                  <Img image={images.roboticsBackdrop} sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
                )}
                <div aria-hidden className="absolute inset-0 bg-linear-to-br from-accent/45 via-ink/30 to-ink/80" />
              </Parallax>
              {/* Subject: the hardware, edges dissolved into the field, with its detection boxes. */}
              <div className="absolute inset-[6%_4%_10%_14%] [mask-image:radial-gradient(70%_70%_at_55%_50%,black_55%,transparent_100%)]">
                <Img image={copy.image} sizes="(min-width: 1024px) 48vw, 90vw" className="object-cover" />
                <SensorBoxes
                  label={t.stageLabel}
                  boxes={[
                    { x: 1420, y: 880, w: 440, h: 560, label: t.stageBoxes[0] },
                    { x: 1480, y: 560, w: 260, h: 320, label: t.stageBoxes[1] },
                  ]}
                />
              </div>
            </div>
          </ClipReveal>

          {/* Overlay: the sensor UI card, nearest layer. */}
          <Parallax
            speed={1.12}
            className="relative z-10 mx-4 -mt-24 sm:absolute sm:bottom-8 sm:left-0 sm:mx-0 sm:mt-0 sm:w-[min(320px,60%)] lg:-left-10"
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
