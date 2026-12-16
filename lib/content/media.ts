import type { ImageRef, VideoRef } from "./types";

/**
 * Media manifest. Keys are a fixed contract used by the seed content and pages;
 * the media pipeline replaces the values (files under /public/images and /public/media).
 * Every entry must be listed in public/images/PROVENANCE.md or public/media/PROVENANCE.md.
 */
const photo = (key: string, alt: string, credit: string): ImageRef => ({
  src: `/images/${key}.jpg`,
  alt,
  width: 2400,
  height: 1500,
  credit,
});

/** Phones: the `-sm` files (640 wide, about a quarter of the size) come first and match below 768px. */
const PHONE = "(max-width: 767px)";
const loop = (key: string, label: string, posterAlt: string, credit: string): VideoRef => ({
  sources: [
    { src: `/media/${key}-sm.webm`, type: "video/webm", media: PHONE },
    { src: `/media/${key}-sm.mp4`, type: "video/mp4", media: PHONE },
    { src: `/media/${key}.webm`, type: "video/webm" },
    { src: `/media/${key}.mp4`, type: "video/mp4" },
  ],
  poster: { src: `/media/${key}-poster.avif`, alt: posterAlt, width: 1280, height: 720, credit },
  label,
  credit,
});

export const images = {
  roboticsBackdrop: photo(
    "roboticsBackdrop",
    "Macro of a dark navy circuit board, gold pads and fine traces fading into shadow",
    "Photo: Vishnu Mohanan / Unsplash",
  ),
  roboticsArm: photo(
    "roboticsArm",
    "Black and silver collaborative robot arm with an open two-finger gripper against a black backdrop",
    "Photo: Pavel Danilyuk / Pexels",
  ),
  serviceRobotics: photo(
    "serviceRobotics",
    "Cobot wrist with a mounted vision camera above a parallel gripper, shallow focus on grey",
    "Photo: Pavel Danilyuk / Pexels",
  ),
  serviceAgents: photo(
    "serviceAgents",
    "Two glass rings on black, light splitting into thin rainbow edges across their curves",
    "Photo: Veli Batuhan Aytaç / Unsplash",
  ),
  serviceAutomation: photo(
    "serviceAutomation",
    "Bundle of red fibre-optic strands fanning across the frame, amber light glowing at each tip",
    "Photo: Compare Fibre / Unsplash",
  ),
  serviceEngineering: photo(
    "serviceEngineering",
    "Tweezers placing a microcontroller chip onto a green development board on a dark bench mat",
    "Photo: Vishnu Mohanan / Unsplash",
  ),
  aboutLab: photo(
    "aboutLab",
    "Warm-lit electronics bench with a bench power supply, cutting mat, ultrasonic sensors, magnifier and a drone frame",
    "Photo: ThisIsEngineering / Pexels",
  ),
  workVision: photo(
    "workVision",
    "Low view along black circuit boards in an assembly machine, a red placement head poised above them",
    "Photo: Louis Reed / Unsplash",
  ),
  workAgent: photo(
    "workAgent",
    "Half-open laptop glowing coral and blue in a dark room, its light spilling across the desk",
    "Photo: Ales Nesetril / Unsplash",
  ),
  workAutomation: photo(
    "workAutomation",
    "Curving roller conveyors carrying parcels through a multi-level automated sorting centre",
    "Photo: Hyundai Motor Group / Unsplash",
  ),
  founder: {
    src: "/images/founder.webp",
    alt: "Portrait of Saad Toor, founder of Orbact, in black and white against a dark background",
    width: 900,
    height: 1200,
    credit: "Photo supplied by Orbact",
  },
} satisfies Record<string, ImageRef>;

export const videos: Record<"roboticsLoop" | "servicesHero" | "automationLoop", VideoRef | undefined> = {
  roboticsLoop: loop(
    "roboticsLoop",
    "Slow macro move across a circuit board: amber copper traces and rows of solder joints drifting in and out of focus",
    "Macro of amber copper traces and solder joints on a circuit board",
    "Video: Tima Miroshnichenko / Pexels",
  ),
  servicesHero: loop(
    "servicesHero",
    "Slowly turning bundle of optical fibres on a dark ground, points of light travelling along each strand",
    "Fibre strands radiating from a central point, light at their tips on a dark ground",
    "Video: Nicola Narracci / Pexels",
  ),
  automationLoop: loop(
    "automationLoop",
    "Dense field of fibre-optic strands swaying, amber light pulsing through blue-violet fibres",
    "Field of blue-violet fibre-optic strands with amber light at their tips",
    "Video: Pachon in Motion / Pexels",
  ),
};
