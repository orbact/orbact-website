import { ClipReveal } from "@/components/motion/reveal";
import { Parallax } from "@/components/motion/parallax";
import { Button } from "@/components/ui/button";
import { SnapDots } from "@/components/ui/snap-dots";
import type { HomePage } from "@/lib/content/types";
import { Img } from "./img";
import { homeUi } from "./strings";
import { SensorBoxes } from "./synthetic";

/**
 * Robotics: the ink slab with the page's orange field. Two layers: the CMS hardware photo, full bleed at parallax
 * 0.85 and graded to monochrome, with its detection boxes; and the sensor UI card at 1.12. It stays a still photo,
 * so this frame always shows the robot the sensor card reports on.
 */
export function Robotics({ copy }: { copy: HomePage["robotics"] }) {
  const t = homeUi.sensor;
  return (
    <section id="robotics" data-surface="ink" className="slab mt-(--section-y)">
      {/* The orange field, at section scale. */}
      <div
        aria-hidden
        className="absolute inset-0 rounded-[inherit] bg-[radial-gradient(55%_65%_at_78%_52%,color-mix(in_srgb,var(--color-accent)_38%,transparent),transparent_72%),radial-gradient(40%_40%_at_10%_100%,color-mix(in_srgb,var(--color-accent-soft)_16%,transparent),transparent_70%)]"
      />

      <div className="container-site relative grid gap-12 py-(--section-y) max-md:gap-6 lg:grid-cols-12 lg:items-center lg:gap-6">
        <div className="flex flex-col items-start gap-6 max-md:gap-4 lg:col-span-5">
          <h2 className="display-face text-display">{copy.title}</h2>
          <p className="text-lead max-w-[44ch] text-fog max-md:text-small">{copy.body}</p>
          <ul id="robotics-points" className="pts-row swipe-row mt-2 flex w-full flex-col">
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
          <SnapDots target="robotics-points" count={copy.points.length} className="self-stretch" />
          <Button href={copy.cta.href} variant="ghost" className="mt-2">
            {copy.cta.label}
          </Button>
        </div>

        <div className="relative max-md:order-first lg:col-span-7">
          <ClipReveal className="robo-photo relative aspect-[4/3] rounded-card sm:aspect-[5/4]">
            <div className="absolute inset-0">
              {/* One full-bleed layer; oversized only where the parallax runs (Parallax: ≥1024, ±75px), so phones keep the whole arm. */}
              <Parallax speed={0.85} className="absolute inset-0 lg:-inset-y-20">
                <Img image={copy.image} sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
                <div aria-hidden className="absolute inset-0 bg-linear-to-br from-accent/20 via-transparent to-ink/70" />
                <SensorBoxes
                  label={t.stageLabel}
                  boxes={[
                    // Covers the whole gripper down to the finger tips; label inside, so it no longer lands in the wrist box above.
                    { x: 1400, y: 880, w: 440, h: 570, label: t.stageBoxes[0], labelAt: "inside" },
                    { x: 1480, y: 560, w: 220, h: 320, label: t.stageBoxes[1] },
                  ]}
                />
              </Parallax>
            </div>
          </ClipReveal>

          {/* Overlay: the sensor UI card, nearest layer. */}
          <Parallax
            speed={1.12}
            className="relative z-10 mx-4 -mt-10 max-md:hidden sm:absolute sm:bottom-6 sm:left-6 sm:mx-0 sm:mt-0 sm:w-[min(320px,60%)]"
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
