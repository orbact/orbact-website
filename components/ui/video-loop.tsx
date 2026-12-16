"use client";

import { Pause, Play } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { VideoRef } from "@/lib/content/types";
import { ui } from "@/lib/i18n";
import { useHeavyMotion } from "@/lib/motion/hooks";
import { cn } from "@/lib/utils";

/**
 * Muted ambient loop (DESIGN.md). preload="none" until near view; plays only while visible and only on
 * full motion without low power or Save-Data, otherwise the poster is all that loads.
 * The poster is an optimised next/image underneath (responsive AVIF, the LCP candidate), not the video's poster
 * attribute, so the video is never the LCP element; the video fades in over it once a frame plays.
 */
export function VideoLoop({
  video,
  control,
  priority,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  className,
  videoClassName,
}: {
  video: VideoRef;
  /** Visible pause/play button: required when the loop is larger than a card. */
  control?: boolean;
  /** Above the fold (a hero): preload the poster. */
  priority?: boolean;
  sizes?: string;
  className?: string;
  videoClassName?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const canPlay = useHeavyMotion();
  const [paused, setPaused] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v || !canPlay || paused) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          v.preload = "auto";
          v.muted = true;
          v.play().catch(() => {});
        } else v.pause();
      },
      { rootMargin: "25% 0px" },
    );
    io.observe(v);
    return () => {
      io.disconnect();
      v.pause();
    };
  }, [canPlay, paused]);

  return (
    <div className={cn("relative", className)}>
      <Image src={video.poster.src} alt="" fill priority={priority} sizes={sizes} className={cn("object-cover", videoClassName)} />
      <video
        ref={ref}
        muted
        playsInline
        loop
        preload="none"
        width={video.poster.width}
        height={video.poster.height}
        aria-label={video.label}
        onPlaying={() => setPlaying(true)}
        className={cn("relative size-full object-cover transition-opacity duration-(--dur-ui)", !playing && "opacity-0", videoClassName)}
      >
        {video.sources.map((s) => (
          <source key={s.src} src={s.src} type={s.type} media={s.media} />
        ))}
      </video>
      {control && canPlay && (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? ui.video.play : ui.video.pause}
          className="btn btn-icon press absolute right-4 bottom-4"
        >
          {paused ? <Play aria-hidden className="size-4" /> : <Pause aria-hidden className="size-4" />}
        </button>
      )}
    </div>
  );
}
