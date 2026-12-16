import type { ImageRef } from "@/lib/content/types";
import { Img } from "./img";
import { Play } from "./play";
import { homeUi } from "./strings";
import { SensorBoxes } from "./synthetic";
import "./home.css";

/** Box centres in the 2400×1500 photo space: the reticle steps between them. */
const WRIST = { x: 1480, y: 560, w: 220, h: 320 };
const GRIPPER = { x: 1400, y: 880, w: 440, h: 430 };

/**
 * Robotics, seen through computer vision: a full-width band between the services and "How we work" with the CMS
 * robot photo, its detection boxes, a scan line sweeping the frame and a tracking reticle stepping between the wrist
 * and the gripper. Everything is drawn in code (SVG + CSS transforms). The picture drifts slowly as the band crosses
 * the screen; loops run only while on screen and under full motion, and reduced motion shows the boxes at rest.
 */
export function RoboticsBand({ image }: { image?: ImageRef }) {
  if (!image) return null;
  const t = homeUi.sensor;
  return (
    <div className="mt-(--section-y) px-3 md:px-4">
      <div data-surface="ink" className="video-band mx-auto max-w-[1600px]">
        <div className="video-band-media absolute inset-0">
          <Img image={image} sizes="100vw" className="object-cover" />
          <SensorBoxes
            label={t.stageLabel}
            boxes={[
              { ...GRIPPER, label: t.stageBoxes[0] },
              { ...WRIST, label: t.stageBoxes[1] },
            ]}
          />
          <Play aria-hidden className="vision pointer-events-none absolute inset-0">
            <svg viewBox="0 0 2400 1500" preserveAspectRatio="xMidYMid slice" className="size-full">
              <rect className="vision-scan fill-accent" x={0} y={0} width={2400} height={3} />
              <g className="vision-reticle stroke-accent" fill="none" style={{ strokeWidth: 2 }}>
                <circle r={34} vectorEffect="non-scaling-stroke" />
                <path d="M -60 0 H -40 M 40 0 H 60 M 0 -60 V -40 M 0 40 V 60" vectorEffect="non-scaling-stroke" />
              </g>
            </svg>
          </Play>
        </div>
        <div aria-hidden className="absolute top-4 left-4 z-1 flex items-center gap-2 rounded-pill bg-ink/70 px-3 py-1.5 md:top-6 md:left-6">
          <span className="vision-dot size-1.5 rounded-full bg-accent" />
          <span className="illus">{homeUi.illustrative}</span>
        </div>
      </div>
    </div>
  );
}
