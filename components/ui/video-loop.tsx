"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { VideoRef } from "@/lib/content/types";
import { ui } from "@/lib/i18n";
import { useHeavyMotion } from "@/lib/motion/hooks";
import { cn } from "@/lib/utils";

/**
 * Muted ambient loop (DESIGN.md §9). preload="none" until near view; plays only while visible and only on
 * full motion without low power or Save-Data, otherwise the poster is all that loads. Never use as the LCP element.
 */
export function VideoLoop({
  video,
  control,
  className,
  videoClassName,
}: {
  video: VideoRef;
  /** Visible pause/play button: required when the loop is larger than a card. */
  control?: boolean;
  className?: string;
  videoClassName?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const canPlay = useHeavyMotion();
  const [paused, setPaused] = useState(false);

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
      <video
        ref={ref}
        muted
        playsInline
        loop
        preload="none"
        poster={video.poster.src}
        width={video.poster.width}
        height={video.poster.height}
        aria-label={video.label}
        className={cn("size-full object-cover", videoClassName)}
      >
        {video.sources.map((s) => (
          <source key={s.src} src={s.src} type={s.type} />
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
