import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ClipReveal } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SnapDots } from "@/components/ui/snap-dots";
import { SectionHeader } from "@/components/ui/section-header";
import type { HomePage, Service, Work } from "@/lib/content/types";
import { Img } from "./img";
import { homeUi } from "./strings";

/** Selected work (DESIGN.md): three CMS works; a snap carousel below 1024px with a visible peek. */
export function Works({ copy, works, services }: { copy: HomePage["works"]; works: Work[]; services: Service[] }) {
  const t = homeUi.works;
  const name = (slug: string) => services.find((s) => s.slug === slug)?.shortTitle ?? slug;

  return (
    <section id="work" className="section-y">
      <div className="container-site flex flex-col gap-10 md:gap-14">
        <div className="flex flex-col items-start gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeader title={copy.title} intro={copy.intro} align="start" />
          <Button href="/works" variant="ghost" className="shrink-0">
            {t.all}
          </Button>
        </div>

        <ul id="home-works" className="works-track">
          {works.map((w) => (
            <li key={w.slug}>
              <article className="work-card relative flex h-full flex-col gap-5">
                <div className="relative">
                  <ClipReveal className="work-media relative aspect-[16/10] rounded-card-sm bg-paper-sunk">
                    <Img image={w.hero} sizes="(min-width: 1024px) 31vw, 84vw" className="object-cover" color />
                  </ClipReveal>
                  {w.status !== "client" && <Badge status={w.status} className="absolute top-3 left-3" />}
                </div>
                {/* Always two lines tall, and the details follow straight after: the divider lines up across the cards. */}
                <h3 className="face-h3 text-h3 line-clamp-2 min-h-[2lh]">
                  <Link
                    href={`/works/${w.slug}`}
                    className="rounded-[4px] after:absolute after:inset-0 after:rounded-card-sm after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-accent-ink"
                  >
                    {w.title}
                    <ArrowRight aria-hidden className="work-arrow ml-2 inline size-5 align-[-0.1em] text-accent-ink" strokeWidth={1.75} />
                  </Link>
                </h3>
                <dl className="grid grid-cols-3 gap-4 border-t border-line pt-4 text-caption max-[479px]:grid-cols-1 max-[479px]:gap-2">
                  {[
                    [t.service, w.services.map(name).join(", ")],
                    [t.industry, w.industry],
                    [t.deliverables, w.deliverables.slice(0, 2).join(", ")],
                  ].map(([k, v]) => (
                    <div key={k} className="flex flex-col gap-1 max-[479px]:flex-row max-[479px]:justify-between max-[479px]:gap-4">
                      <dt className="text-graphite">{k}</dt>
                      <dd className="font-[560] text-ink max-[479px]:text-right">{v}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            </li>
          ))}
        </ul>
        <SnapDots target="home-works" count={works.length} className="-mt-6" />
        <p aria-hidden className="-mt-6 flex items-center gap-2 text-caption text-graphite max-md:hidden lg:hidden">
          {t.swipe}
          <ArrowRight className="size-3.5" strokeWidth={1.75} />
        </p>
      </div>
    </section>
  );
}
