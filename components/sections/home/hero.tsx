import type { CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import { Tag } from "@/components/ui/tag";
import type { HomePage } from "@/lib/content/types";
import { HeroRing } from "./hero-ring";
import { Img } from "./img";
import { homeUi } from "./strings";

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
 * First viewport (DESIGN.md §1): inset panel, the open ring behind a centred stack, and the "Scroll" notch.
 * The ring is a pre-rendered still from the shader (scripts/capture-hero-still.mjs), always painted first;
 * HeroRing may fade the live WebGL ring in over it on capable desktops. The entrance is CSS-only.
 */
export function Hero({ hero, nextId }: { hero: HomePage["hero"]; nextId: string }) {
  const [first, second] = splitTitle(hero.title);
  return (
    <section className="hero">
      <div data-ring-frame="" className="hero-frame">
        <Img
          image={{ src: "/images/hero-ring.jpg", alt: "" }}
          priority
          sizes="(min-width: 1024px) 125vw, (min-width: 768px) 219vw, 270vw"
          className="object-cover"
        />
      </div>
      <HeroRing />

      <div className="container-site flex flex-col items-center gap-6 py-28 text-center md:py-32">
        <span className="hero-in" style={i(0)}>
          <Tag>{hero.tag}</Tag>
        </span>
        <h1 className="hero-title display-face-xl leading-(--text-display-xl--line-height) tracking-(--text-display-xl--letter-spacing)">
          <span className="hero-line hero-in" style={i(1)}>
            {first}
          </span>
          <span className="hero-line hero-in" style={i(2)}>
            {second}
          </span>
        </h1>
        <p className="hero-in text-lead max-w-[40ch] text-graphite md:max-w-[46ch] lg:max-w-[40ch]" style={i(4)}>
          {hero.lead}
        </p>
        <div className="hero-in flex flex-wrap justify-center gap-3" style={i(5)}>
          <Button href={hero.primaryCta.href} magnetic arrow>
            {hero.primaryCta.label}
          </Button>
          <Button href={hero.secondaryCta.href} variant="secondary">
            {hero.secondaryCta.label}
          </Button>
        </div>
      </div>

      <a href={`#${nextId}`} className="notch-scroll press">
        <span aria-hidden className="scroll-cue" />
        {homeUi.scroll}
      </a>
    </section>
  );
}
