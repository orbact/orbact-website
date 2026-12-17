import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Info, UserCheck } from "lucide-react";
import type { ReactNode } from "react";
import { Parallax } from "@/components/motion/parallax";
import { ClipReveal } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";
import { SmartImage } from "@/components/ui/smart-image";
import type { Work } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import { HeroTitle } from "../services/page-parts";
import { pagesUi } from "../services/strings";
import "../services/inner.css";

const t = pagesUi.works;
const pad = (n: number) => String(n).padStart(2, "0");

/** Top-of-page notice that the entry is a concept, sample or Orbact build, not a delivered client project (CLAUDE.md claims rules). */
export function WorkBanner({ status }: { status: Work["status"] }) {
  if (status === "client") return null;
  return (
    <div role="note" className="flex items-start gap-3 rounded-card-sm bg-surface p-4 shadow-1 md:items-center md:rounded-pill md:py-2 md:pr-5 md:pl-2">
      <Badge status={status} className="shrink-0" />
      <p className="flex items-start gap-2 text-small text-graphite md:items-center">
        <Info aria-hidden className="mt-0.5 size-4 shrink-0 md:mt-0" strokeWidth={1.75} />
        {t.banner[status]}
      </p>
    </div>
  );
}

export function WorkHeader({ work }: { work: Work }) {
  return (
    <header className="container-site flex flex-col gap-8 pt-28 pb-10 md:pt-36 md:pb-14">
      <WorkBanner status={work.status} />
      <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-6">
        <div className="flex flex-col items-start gap-6 lg:col-span-8">
          <Link
            href="/works"
            className="group inline-flex h-10 items-center gap-2 rounded-pill text-small font-[560] text-graphite transition-colors duration-(--dur-hover) hover:text-ink"
          >
            <ArrowLeft aria-hidden className="size-4 transition-transform duration-(--dur-hover) ease-out group-hover:-translate-x-0.5" strokeWidth={1.75} />
            {t.back}
          </Link>
          <HeroTitle id="work-title" text={work.title} />
        </div>
        <p className="text-lead max-w-[46ch] text-graphite lg:col-span-4 lg:pb-2">{work.summary}</p>
      </div>
    </header>
  );
}

/** Full-bleed hero: CSS clip reveal on load (no hydration wait for LCP), then a slow parallax on desktop. */
export function WorkHeroMedia({ work }: { work: Work }) {
  return (
    <div className="mx-3 md:mx-4">
      <div className="media-enter relative aspect-4/3 overflow-hidden rounded-panel bg-ink sm:aspect-video lg:aspect-21/9">
        <div className="absolute inset-0">
          <Parallax speed={0.9} className="absolute inset-x-0 -inset-y-[8%]">
            <SmartImage image={work.hero} fill priority sizes="100vw" className="object-cover" data-color="" />
          </Parallax>
        </div>
      </div>
    </div>
  );
}

export function WorkMeta({ work, serviceLabels }: { work: Work; serviceLabels: Record<string, string> }) {
  const chip = "rounded-pill border border-line bg-surface px-3 py-1 text-caption";
  const rows: { label: string; value: ReactNode }[] = [
    {
      label: t.service,
      value: (
        <ul className="flex flex-col gap-1">
          {work.services.map((s) => (
            <li key={s}>
              <Link href={`/services#${s}`} className="text-accent-ink underline-offset-4 hover:underline">
                {serviceLabels[s] ?? s}
              </Link>
            </li>
          ))}
        </ul>
      ),
    },
    { label: t.industry, value: work.industry },
    {
      label: t.deliverables,
      value: (
        <ul className="flex flex-col gap-1">
          {work.deliverables.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      ),
    },
    {
      label: t.stack,
      value: (
        <ul className="flex flex-wrap gap-1.5">
          {work.stack.map((s) => (
            <li key={s} className={cn(chip, "font-[560] text-graphite")}>
              {s}
            </li>
          ))}
        </ul>
      ),
    },
  ];
  return (
    <dl className="container-site grid gap-8 py-12 max-md:grid-cols-2 max-md:gap-x-5 max-md:gap-y-6 max-md:py-8 sm:grid-cols-2 md:py-16 lg:grid-cols-4 lg:gap-6">
      {rows.map((r) => (
        <div key={r.label} className="flex flex-col gap-3 border-t border-line pt-4">
          <dt className="text-caption font-[560] text-graphite">{r.label}</dt>
          <dd className="text-small">{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function StoryRow({ id, title, children, ink }: { id: string; title: string; children: ReactNode; ink?: boolean }) {
  return (
    <section
      aria-labelledby={`${id}-title`}
      data-surface={ink ? "ink" : undefined}
      className={cn(ink && "mx-3 rounded-panel bg-ink bg-(image:--grad-ink-sheen) text-paper md:mx-4")}
    >
      <div className={cn("container-site grid gap-8 lg:grid-cols-12 lg:gap-6", ink ? "section-y" : "py-14 md:py-20")}>
        <h2 id={`${id}-title`} className="face-h2 text-h2 lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
          {title}
        </h2>
        <div className="lg:col-span-7 lg:col-start-6">{children}</div>
      </div>
    </section>
  );
}

/** Challenge → Approach → System → Human checkpoints → Outcome (DESIGN.md case study). Outcomes stay qualitative. */
export function WorkStory({ work }: { work: Work }) {
  const s = t.sections;
  return (
    <div className="flex flex-col">
      {!!work.challenge.length && (
        <StoryRow id="challenge" title={s.challenge}>
          <div className="flex flex-col gap-6">
            {work.challenge.map((p) => (
              <p key={p} className="face-h3 text-h3">
                {p}
              </p>
            ))}
          </div>
        </StoryRow>
      )}

      {!!work.approach.length && (
        <StoryRow id="approach" title={s.approach}>
          <ol className="flex flex-col">
            {work.approach.map((p, i) => (
              <li key={p} className="flex gap-5 border-t border-line py-5 first:border-t-0 first:pt-0">
                <span className="pt-1 font-mono text-caption text-graphite tabular">{pad(i + 1)}</span>
                <span className="text-lead">{p}</span>
              </li>
            ))}
          </ol>
        </StoryRow>
      )}

      <StoryRow id="system" title={s.system}>
        {/* Illustrative outline built from the CMS list: a rail with one node per component, input at the top. */}
        {/* A black instrument panel: the outline as a pipeline, a signal running input to output as it scrolls by. */}
        <div data-surface="ink" className="rounded-card bg-ink p-4 text-paper shadow-ink-card md:p-6">
        <ol aria-label={t.systemLabel} className="sys-steps relative flex flex-col gap-3 pl-10">
          <span aria-hidden className="absolute top-4 bottom-4 left-[11px] w-0.5 rounded-full bg-ink-line" />
          {/* Track = the rail's height, so the dot covers the whole rail. overflow-clip, not hidden: hidden would become view()'s scroller. */}
          <span aria-hidden className="absolute top-4 bottom-4 left-[7px] w-2.5 overflow-clip">
            <span className="rail-pulse absolute inset-0 opacity-0">
              <span className="absolute bottom-0 size-2.5 rounded-full bg-accent" />
            </span>
          </span>
          {work.system.map((p, i) => (
            <li key={p} className="relative rounded-card-sm bg-ink-raised p-5 shadow-ink-card">
              <span
                aria-hidden
                className={cn(
                  "absolute top-6 -left-[34px] size-3 rounded-full border-2 border-ink",
                  i === 0 ? "bg-accent" : "bg-fog",
                )}
              />
              <span className="flex items-baseline gap-3">
                <span className="font-mono text-caption text-fog tabular">S{pad(i + 1)}</span>
                <span className="text-body">{p}</span>
              </span>
            </li>
          ))}
          {/* Only where the work names a human checkpoint: the closing step is a claim about the build. */}
          {!!work.checkpoints.length && (
            <li className="relative flex items-center gap-3 rounded-card-sm p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-accent)_45%,transparent)]">
              <span aria-hidden className="absolute top-1/2 -left-[34px] size-3 -translate-y-1/2 rounded-full border-2 border-ink bg-accent" />
              <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-accent text-ink">
                <UserCheck className="size-4" strokeWidth={2} />
              </span>
              <span className="text-body">{t.approveStep}</span>
            </li>
          )}
        </ol>
        </div>
      </StoryRow>

      {!!work.checkpoints.length && (
        <StoryRow id="checkpoints" title={s.checkpoints}>
          <ul className="flex flex-col gap-3">
            {work.checkpoints.map((p) => (
              <li key={p} className="flex items-start gap-4 rounded-card-sm bg-surface p-5 shadow-2">
                <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-ink text-paper">
                  <Check className="size-4" strokeWidth={2.25} />
                </span>
                <span className="text-body">{p}</span>
              </li>
            ))}
          </ul>
        </StoryRow>
      )}

      {!!work.outcome.length && (
        <StoryRow id="outcome" title={s.outcome}>
          <ul className="flex flex-col gap-6">
            {work.outcome.map((p) => (
              <li key={p} className="face-h3 text-h3">
                {p}
              </li>
            ))}
          </ul>
        </StoryRow>
      )}

      {!!work.gallery?.length && (
        <section aria-labelledby="gallery-title" className="container-site py-14 md:py-20">
          <h2 id="gallery-title" className="face-h2 text-h2">
            {s.gallery}
          </h2>
          <ul className="mt-10 grid gap-6 md:grid-cols-2">
            {work.gallery.map((img) => (
              <li key={img.src}>
                <ClipReveal className="relative aspect-16/10 rounded-card">
                  <div className="absolute inset-0">
                    <SmartImage image={img} fill sizes="(min-width: 768px) 46vw, 100vw" className="object-cover" data-color="" />
                  </div>
                </ClipReveal>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function NeighbourCard({ work, dir }: { work: Work; dir: "previous" | "next" }) {
  const Icon = dir === "previous" ? ArrowLeft : ArrowRight;
  return (
    <article className="stretched-host zoom-host lift-host group relative flex items-center gap-5 rounded-card bg-surface p-3 pr-6 shadow-2">
      <div className="zoom-media relative aspect-square w-24 shrink-0 overflow-hidden rounded-card-sm md:w-32">
        <SmartImage image={work.hero} alt="" fill sizes="128px" className="object-cover" data-color="" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="flex items-center gap-2 text-caption text-graphite">
          {dir === "previous" && <Icon aria-hidden className="size-3.5" strokeWidth={1.75} />}
          {t[dir]}
          {dir === "next" && <Icon aria-hidden className="size-3.5" strokeWidth={1.75} />}
        </span>
        <h3 className="face-h3 text-lead line-clamp-2">
          <Link href={`/works/${work.slug}`} className="stretched-link">
            {work.title}
          </Link>
        </h3>
      </div>
    </article>
  );
}

export function WorkNeighbours({ prev, next }: { prev?: Work; next?: Work }) {
  if (!prev && !next) return null;
  return (
    <nav aria-label={t.more} className="container-site pt-14 md:pt-20">
      <div className="grid gap-4 md:grid-cols-2 md:gap-6">
        {prev && <NeighbourCard work={prev} dir="previous" />}
        {next && <NeighbourCard work={next} dir="next" />}
      </div>
    </nav>
  );
}
