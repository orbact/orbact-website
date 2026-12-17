import { Parallax } from "@/components/motion/parallax";
import type { CSSProperties } from "react";
import { CircuitField, PageField } from "@/components/motion/circuit-field";
import { WordReveal } from "@/components/motion/word-reveal";
import { RING_PATH } from "@/components/site/logo";
import { SmartImage } from "@/components/ui/smart-image";
import type { AboutPage, ImageRef } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import { Ecosystem } from "../home/closing";
import { MobileMore } from "@/components/ui/mobile-more";
import { MobileTabBar, MobileTabs } from "@/components/ui/mobile-tabs";
import { SnapDots } from "@/components/ui/snap-dots";
import { Play } from "../home/play";
import { HeroTitle, HeroWords } from "../services/page-parts";
import { pagesUi } from "../services/strings";
import { RoadmapScrub } from "./roadmap-scrub";

const t = pagesUi.about;

/** Hero: H1 + mission, then the lab bench full-bleed with a CSS clip on load and a slow parallax on desktop. */
export function AboutHero({ hero }: { hero: AboutPage["hero"] }) {
  return (
    <>
      <section aria-labelledby="about-title" className="container-site relative isolate pt-32 pb-10 md:pt-44 md:pb-14">
        <PageField />
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-6">
          <div className="flex flex-col items-start gap-6 lg:col-span-8">
            <HeroTitle id="about-title" text={hero.title} />
          </div>
          <HeroWords text={hero.lead} className="text-lead max-w-[46ch] text-graphite lg:col-span-4 lg:pb-2" />
        </div>
      </section>
      {hero.image && (
        <div className="mx-3 md:mx-4">
          <div className="media-enter relative aspect-4/5 overflow-hidden rounded-panel bg-ink sm:aspect-video lg:aspect-21/9">
            <div className="absolute inset-0">
              <Parallax speed={0.86} className="absolute inset-x-0 -inset-y-[10%]">
                <SmartImage image={hero.image} fill priority sizes="100vw" className="object-cover" />
              </Parallax>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/**
 * Vision, as one wide white card with the circuit field in its lower-left corner (light, so it never doubles the black
 * philosophy slab that follows). The mission is not repeated here: the hero lead
 * already states it. The heading names the card; the statement is its body (no label above a statement).
 */
export function Vision({ vision }: { vision: string }) {
  return (
    <section aria-labelledby="vision-title" className="relative isolate mx-3 my-(--section-y) overflow-hidden rounded-panel bg-surface shadow-2 md:mx-4">
      {/* The field lives in the empty lower-left corner, under the heading column and clear of all text. */}
      <div aria-hidden className="absolute inset-0 -z-1 [mask-image:radial-gradient(38%_60%_at_10%_100%,black,transparent)]">
        <CircuitField settled />
      </div>
      <div className="container-site grid gap-8 py-16 max-md:gap-5 max-md:py-12 md:py-24 lg:grid-cols-12 lg:gap-6">
        <h2 id="vision-title" className="face-h2 text-h2 lg:col-span-4">
          {t.vision}
        </h2>
        <p className="face-h3 max-w-[32ch] text-h3 lg:col-span-7 lg:col-start-6">{vision}</p>
      </div>
    </section>
  );
}

/** Philosophy: a scrubbed word reveal on an ink slab over a dimmed circuit macro (the page's one dealt scroll moment). */
export function Philosophy({ philosophy, backdrop }: { philosophy: AboutPage["philosophy"]; backdrop?: ImageRef }) {
  return (
    <section aria-label={t.philosophy} data-surface="ink" className="relative isolate mx-3 overflow-hidden rounded-panel bg-ink text-paper md:mx-4">
      {backdrop && (
        <div aria-hidden className="absolute inset-0 -z-10">
          <SmartImage image={backdrop} alt="" fill sizes="100vw" className="object-cover opacity-30" />
          <div className="absolute inset-0 bg-linear-to-b from-ink via-ink/70 to-ink" />
        </div>
      )}
      <div className="container-site section-y flex flex-col items-start gap-10">
        <WordReveal as="blockquote" text={philosophy.quote} className="display-face max-w-[18ch] text-display" />
        <p className="text-lead max-w-[52ch] text-fog lg:ml-[41.666%]">{philosophy.body}</p>
      </div>
    </section>
  );
}

/** Founder portrait; the monogram on the open-ring motif is the fallback when no image is passed. */
export function FounderCard({ name, role, note, image }: { name: string; role: string; note: string; image?: ImageRef }) {
  const initials = name
    .split(/\s+/)
    .map((w) => w[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <article className="founder-card flex flex-col gap-6 rounded-card bg-surface p-6 shadow-2 md:p-8">
      <div data-surface="ink" className={cn("relative overflow-hidden rounded-card-sm bg-ink", image ? "aspect-4/5" : "aspect-square")}>
        {image ? (
          <SmartImage image={image} fill sizes="(min-width: 1024px) 30vw, (min-width: 768px) 60vw, 100vw" className="object-cover object-top" />
        ) : (
          <>
            <div aria-hidden className="absolute inset-0 bg-(image:--grad-hero) opacity-40 blur-[40px]" />
            <svg aria-hidden="true" viewBox="0 0 200 200" className="absolute inset-[12%] text-accent">
              <path d={RING_PATH} fill="currentColor" />
              {/* The gap is where the person sits (DESIGN.md). */}
              <circle cx="47" cy="47" r="9" className="fill-steel" />
            </svg>
            <span aria-hidden className="display-face-xl absolute inset-0 grid place-items-center text-display leading-none text-paper">
              {initials}
            </span>
          </>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="face-h3 text-h3">{name}</h3>
        <p className="text-small text-graphite">{role}</p>
      </div>
      <p className="text-small text-graphite">{note}</p>
    </article>
  );
}

/** Raycast-style roster of the internal agents with status chips (DESIGN.md About). */
export function AgentRoster({ agents }: { agents: AboutPage["agents"] }) {
  const assisting = agents.some((a) => a.status === "assisting");
  // e.g. "2 assisting · 5 in development"; statuses with no agents are left out.
  const summary = (["assisting", "in-development"] as const)
    .map((st) => [agents.filter((a) => a.status === st).length, t.agentStatus[st].toLowerCase()] as const)
    .filter(([n]) => n > 0)
    .map(([n, label]) => `${n} ${label}`)
    .join(" · ");
  return (
    <div data-surface="ink" className="flex h-full flex-col overflow-hidden rounded-card bg-ink text-paper shadow-ink-card">
      <div className="flex items-center justify-between gap-4 border-b border-ink-line px-5 py-4 md:px-6">
        <h3 className="flex items-center gap-3 text-small font-[560]">
          {t.agents}
          <span className="rounded-pill bg-ink-raised px-2 py-0.5 font-mono text-caption text-fog tabular">{agents.length}</span>
        </h3>
        <span className="hidden items-center gap-2 font-mono text-caption text-fog tabular sm:flex">
          <span aria-hidden className={cn("size-1.5 rounded-full", assisting ? "bg-steel" : "bg-mute")} />
          {summary}
        </span>
      </div>
      <Play className="agent-scan flex flex-1 flex-col justify-center" style={{ "--n": agents.length } as CSSProperties}>
      <MobileMore total={agents.length} className="flex flex-1 flex-col">
      <ul className="flex flex-1 flex-col justify-evenly p-2">
        {agents.map((a, i) => (
          <li key={a.name} className="agent-row flex items-center gap-4 rounded-card-sm px-3 py-3 md:px-4" style={{ "--i": i } as CSSProperties}>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-small font-[560]">{a.name}</span>
              <span className="text-caption text-fog">{a.role}</span>
            </span>
            <span
              className={cn(
                "hidden shrink-0 rounded-pill px-2.5 py-1 text-caption font-[560] whitespace-nowrap sm:inline-flex",
                a.status === "assisting" ? "bg-steel text-ink" : "border border-ink-line text-fog",
              )}
            >
              {t.agentStatus[a.status]}
            </span>
          </li>
        ))}
      </ul>
      </MobileMore>
      </Play>
      <p className="border-t border-ink-line px-5 py-4 text-caption text-fog md:px-6">{t.agentsCaption}</p>
    </div>
  );
}

export function OperatingModel({
  model,
  agents,
  founder,
  founderImage,
}: {
  model: AboutPage["model"];
  agents: AboutPage["agents"];
  founder: { name: string; role: string };
  founderImage?: ImageRef;
}) {
  return (
    <section aria-labelledby="model-title" className="container-site section-y">
      <MobileTabs id="model-more" labels={[t.founder, t.agents]}>
      <div className="grid gap-6 max-md:gap-4 lg:grid-cols-12 lg:items-end">
        <h2 id="model-title" className="face-h2 text-h2 lg:col-span-5">
          {model.title}
        </h2>
        <MobileTabBar />
        <p id="model-more-0" data-mtab="0" className="text-lead max-w-[52ch] text-graphite lg:col-span-6 lg:col-start-7">
          {model.body}
        </p>
      </div>
      <div className="mt-12 grid gap-4 max-md:mt-5 md:mt-16 lg:grid-cols-12 lg:gap-6">
        <div data-mtab="0" className="lg:col-span-4">
          <FounderCard name={founder.name} role={founder.role} note={model.founderNote} image={founderImage} />
        </div>
        <div id="model-more-1" data-mtab="1" className="lg:col-span-8">
          <AgentRoster agents={agents} />
        </div>
      </div>
      </MobileTabs>
    </section>
  );
}

export function Roadmap({ stages }: { stages: AboutPage["roadmap"] }) {
  return (
    <section aria-labelledby="roadmap-title" className="mx-3 rounded-panel bg-paper-sunk md:mx-4">
      <div className="container-site section-y">
        <h2 id="roadmap-title" className="face-h2 text-h2">
          {t.roadmap}
        </h2>
        <RoadmapScrub>
          <ol id="roadmap-stages" className="road-row swipe-row relative mt-12 grid gap-10 pl-8 max-md:mt-6 md:mt-16 lg:grid-cols-3 lg:gap-6 lg:pt-12 lg:pl-0">
            {/* Track + drawn line: vertical beside the stages below 1024, horizontal above them from 1024. */}
            <span aria-hidden className="absolute top-2 bottom-2 left-[7px] w-0.5 bg-line lg:top-[7px] lg:right-[calc(33.333%-1.5rem)] lg:bottom-auto lg:left-2 lg:h-0.5 lg:w-auto" />
            <span
              aria-hidden
              data-fill
              className="roadmap-fill absolute top-2 bottom-2 left-[7px] w-0.5 bg-ink lg:top-[7px] lg:right-[calc(33.333%-1.5rem)] lg:bottom-auto lg:left-2 lg:h-0.5 lg:w-auto"
            />
            {stages.map((s) => (
              <li key={s.stage} data-stage-later={s.current ? undefined : ""} className="relative flex flex-col gap-3">
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-1 -left-8 size-4 rounded-full border-2 lg:-top-12 lg:left-0",
                    s.current ? "now-dot border-accent bg-accent" : "border-ink bg-paper-sunk",
                  )}
                />
                <span className="flex items-center gap-3 text-caption text-graphite">
                  <span className="font-mono tabular">{t.stage(s.stage)}</span>
                  {s.current && <span className="rounded-pill bg-ink px-2 py-0.5 font-[560] text-paper">{t.now}</span>}
                </span>
                <h3 className="face-h3 text-h3">{s.title}</h3>
                <p className="max-w-[44ch] text-small text-graphite">{s.body}</p>
              </li>
            ))}
          </ol>
        </RoadmapScrub>
        <SnapDots target="roadmap-stages" count={stages.length} />
      </div>
    </section>
  );
}

/** Who we serve: the page's one orange band (industry names in two marquee rows), then what we do for each. */
export function Industries({ industries }: { industries: AboutPage["industries"] }) {
  const names = industries.map((ind) => ind.name);
  const half = Math.ceil(names.length / 2);
  return (
    <>
      <Ecosystem id="industries" copy={{ tag: "", title: t.industries, caption: "", rows: [names.slice(0, half), names.slice(half)] }} />
      <div className="container-site pb-(--section-y)">
        <MobileMore total={industries.length}>
        <ul className="grid gap-px overflow-hidden rounded-card bg-line md:grid-cols-2 lg:grid-cols-3">
          {industries.map((ind) => (
            <li key={ind.name} className="flex flex-col gap-2 bg-paper p-6 md:p-8">
              <h3 className="face-h3 text-lead">{ind.name}</h3>
              <p className="text-small text-graphite">{ind.body}</p>
            </li>
          ))}
        </ul>
        </MobileMore>
      </div>
    </>
  );
}

export function Principles({ principles }: { principles: AboutPage["principles"] }) {
  return (
    <section aria-labelledby="principles-title" className="container-site section-y">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-6">
        <h2 id="principles-title" className="face-h2 text-h2 lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
          {t.principles}
        </h2>
        <ol id="principles-list" className="prin-row swipe-row flex flex-col lg:col-span-8">
          {principles.map((p) => (
            <li key={p.title} className="border-t border-line py-6 md:py-8">
              <div className="flex flex-col gap-2">
                <h3 className="face-h3 text-h3">{p.title}</h3>
                <p className="max-w-[56ch] text-graphite">{p.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <SnapDots target="principles-list" count={principles.length} className="-mt-4" />
      </div>
    </section>
  );
}
