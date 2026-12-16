import type { CSSProperties, ReactNode } from "react";
import { MousePointerClick } from "lucide-react";
import { CircuitField } from "@/components/motion/circuit-field";
import { Button } from "@/components/ui/button";
import { VideoLoop } from "@/components/ui/video-loop";
import { videos } from "@/lib/content/media";
import type { HomePage } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import { OrbactConsole } from "./console/orbact-console";
import { homeUi } from "./strings";
import "./console/console.css";

/** Two display lines: split after the first sentence ("Intelligence. / Engineered."), else at the middle word. */
function splitTitle(title: string): [string, string] {
  const at = title.indexOf(". ");
  if (at > 0) return [title.slice(0, at + 1), title.slice(at + 2)];
  const words = title.split(" ");
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
}

const i = (n: number) => ({ "--i": n }) as CSSProperties;

/**
 * First viewport: a circuit field behind a centred headline whose words resolve from blur, an orange highlight behind
 * the second line, the CMS pills, then the Orbact Console overhanging the fold. Three pills float around the headline
 * from 1024px; four to ten float in two loose columns beside it, and below 1024 they float as a tilted cluster under it.
 * Behind it all, the automation loop plays faintly, masked clear of the headline.
 */
export function Hero({ hero }: { hero: HomePage["hero"] }) {
  const [first, second] = splitTitle(hero.title);
  const pills = (hero.pills?.length ? hero.pills : (hero.tag ?? "").split("·")).map((s) => s.trim()).filter(Boolean);
  let n = 0;
  const words = (text: string): ReactNode[] =>
    text.split(" ").map((w, k) => (
      <span key={k} className="blur-in inline-block" style={i(n++)}>
        {w}
        {" "}
      </span>
    ));

  return (
    <section className="hero">
      {videos.automationLoop && (
        // Soft ambient layer under the circuit field: the still poster first, the loop fades in once it plays.
        <div aria-hidden className="hero-video">
          <VideoLoop video={videos.automationLoop} priority sizes="100vw" className="size-full" />
        </div>
      )}
      <div className="hero-field">
        <CircuitField />
      </div>
      <div className="container-site flex flex-col items-center gap-7 pt-[calc(var(--nav-h)+48px)] text-center md:pt-[calc(var(--nav-h)+80px)]">
        <div className="hero-head flex w-full max-w-[60rem] flex-col items-center gap-6">
          <h1 className="hero-title display-face-xl leading-(--text-display-xl--line-height) tracking-(--text-display-xl--letter-spacing)">
            <span className="hero-line">{words(first)}</span>
            <span className="hero-line">
              <span className="hero-mark">{words(second)}</span>
            </span>
          </h1>
          <ul className="hero-pills" data-layout={pills.length <= 3 ? "float" : pills.length <= 10 ? "cloud" : "row"} aria-label={homeUi.pillsLabel}>
            {pills.map((p, k) => (
              <li key={p} className={cn("hero-pill", k >= 3 && "max-lg:hidden")} data-pos={k} style={i(k)}>
                <span aria-hidden className="hero-pill-dot" />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <p className="blur-in text-lead max-w-[44ch] text-graphite" style={i(n + 1)}>
          {hero.lead}
        </p>
        <div className="blur-in flex flex-wrap justify-center gap-3" style={i(n + 2)}>
          <Button href={hero.primaryCta.href} magnetic arrow>
            {hero.primaryCta.label}
          </Button>
          <Button href={hero.secondaryCta.href} variant="secondary">
            {hero.secondaryCta.label}
          </Button>
        </div>
      </div>
      <div className="container-site mt-12 md:mt-16">
        <div className="hero-console">
          <OrbactConsole />
        </div>
        <p className="console-hint">
          <MousePointerClick aria-hidden className="size-4 shrink-0" />
          <span className="max-md:hidden">{homeUi.consoleHint}</span>
          <span className="md:hidden">{homeUi.consoleHintTouch}</span>
        </p>
      </div>
    </section>
  );
}
