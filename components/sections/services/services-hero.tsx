import { PageField } from "@/components/motion/circuit-field";
import { SmartImage } from "@/components/ui/smart-image";
import { VideoLoop } from "@/components/ui/video-loop";
import type { ImageRef, ServicesPage } from "@/lib/content/types";
import { HeroWords } from "./page-parts";

/**
 * Short paper hero, then a cinematic media panel that clips in on load and grows to full size as it scrolls
 * (CSS scroll timeline). Video when the CMS has one, else the still.
 */
export function ServicesHero({ hero, fallbackImage }: { hero: ServicesPage["hero"]; fallbackImage?: ImageRef }) {
  const image = hero.image ?? fallbackImage;
  return (
    <>
      <section aria-labelledby="services-title" className="container-site relative isolate pt-32 pb-10 md:pt-44 md:pb-14">
        <PageField />
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-6">
          <div className="flex flex-col items-start gap-6 lg:col-span-8">
            <h1 id="services-title" className="display-face text-display">
              {hero.title}
            </h1>
          </div>
          <HeroWords text={hero.lead} className="text-lead max-w-[46ch] text-graphite lg:col-span-4 lg:pb-2" />
        </div>
      </section>
      <div className="grow-on-scroll mx-3 md:mx-4">
        <div className="media-enter relative aspect-4/5 overflow-hidden rounded-panel bg-ink sm:aspect-video lg:aspect-21/9">
          {hero.video ? (
            <div className="media-mono absolute inset-0">
              <VideoLoop video={hero.video} control priority sizes="100vw" className="size-full" />
            </div>
          ) : image ? (
            <div className="absolute inset-0">
              <SmartImage image={image} fill priority sizes="100vw" className="object-cover" />
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
}
