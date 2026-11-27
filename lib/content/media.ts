import type { ImageRef, VideoRef } from "./types";

/**
 * Media manifest. Keys are a fixed contract used by the seed content and pages;
 * the media pipeline replaces the values (files under /public/images and /public/media).
 * Every entry must be listed in public/images/PROVENANCE.md or public/media/PROVENANCE.md.
 */
const placeholder = (alt: string, w = 2400, h = 1600): ImageRef => ({
  src: "/images/placeholder.svg",
  alt,
  width: w,
  height: h,
  credit: "Placeholder: replace via media pipeline",
});

export const images = {
  heroStill: placeholder("Soft-lit open ring in rose and mint, the Orbact mark rendered in light", 2400, 1500),
  roboticsBackdrop: placeholder("Macro view of a circuit board under rose-tinted light"),
  roboticsArm: placeholder("Industrial robot arm in a dim lab, lit from the side"),
  serviceRobotics: placeholder("Robotic arm picking a part under a machine-vision camera"),
  serviceAgents: placeholder("Close-up of a workstation screen showing an agent's step-by-step task log"),
  serviceAutomation: placeholder("Fibre-optic light trails suggesting data moving between systems"),
  serviceEngineering: placeholder("Microcontroller and sensor board on an engineering bench"),
  aboutLab: placeholder("Engineering workbench with oscilloscope, soldering station and prototype boards"),
  workVision: placeholder("Machine-vision inspection cell checking parts on a conveyor"),
  workAgent: placeholder("Lead qualification agent interface handing a booked call to a human"),
  workAutomation: placeholder("Connected workflow dashboard linking orders, inventory and reporting"),
} satisfies Record<string, ImageRef>;

export const videos: Record<"roboticsLoop" | "servicesHero" | "automationLoop", VideoRef | undefined> = {
  roboticsLoop: undefined,
  servicesHero: undefined,
  automationLoop: undefined,
};
