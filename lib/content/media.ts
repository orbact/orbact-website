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

const loop = (key: string, label: string, posterAlt: string, credit: string): VideoRef => ({
  sources: [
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
  // Orbact builds: real screenshots framed on black, and one plain placeholder until photos arrive.
  buildArticleAgent: photo(
    "buildArticleAgent",
    "Screenshot of the Research & Write Article Agent app: a topic box, a Generate Article button and a finished article below",
    "Screenshot: Orbact",
  ),
  buildPathfinding: photo(
    "buildPathfinding",
    "Screenshot of the Robot Pathfinding Simulator: a grid with a wall of obstacles and the robot's path drawn around them",
    "Screenshot: Orbact",
  ),
  buildJobCrew: photo(
    "buildJobCrew",
    "Illustration, not a screenshot: a diagram of the job application crew, where a job posting, resume, GitHub link and write-up feed a research, profiler, resume and interview agent that produce a tailored resume and interview prep",
    "Illustration: Orbact",
  ),
  buildSupport: photo(
    "buildSupport",
    "Illustration, not a screenshot: a diagram of a customer question going to a support agent that reads the docs, then a quality agent, then the reply, with shared memory under both agents",
    "Illustration: Orbact",
  ),
  buildMeetingNotes: photo(
    "buildMeetingNotes",
    "Illustration, not a screenshot: a diagram of an MP3 or WAV recording going through Whisper for a transcript, then a local LLaMA model that writes a summary, action items and key topics",
    "Illustration: Orbact",
  ),
  buildCodeReview: photo(
    "buildCodeReview",
    "Illustration, not a screenshot: a diagram of pasted code, a choice of review type (bugs, quality, performance, security or general), a local CodeLlama model and the review with Markdown export",
    "Illustration: Orbact",
  ),
  buildProductReviews: photo(
    "buildProductReviews",
    "Illustration, not a screenshot: a diagram of reviews, one or a CSV, going to a local Mistral model that labels sentiment, topic and summary, shown as charts",
    "Illustration: Orbact",
  ),
  buildMedicalNotes: photo(
    "buildMedicalNotes",
    "Illustration, not a screenshot: a diagram of notes, one or a CSV, going to a local LLaMA model that structures symptoms, diagnoses, medications and follow-up, exported as CSV or JSON",
    "Illustration: Orbact",
  ),
  // Robotics builds: labelled renders supplied by the founder (1344×840, 16:10), see PROVENANCE.md.
  buildQuadBike: {
    ...photo(
      "buildQuadBike",
      "AI-generated render, not a photo: an electric quad bike in a workshop, labelled with its IPS touch screen, throttle, motor controller, BLDC motor, Raspberry Pi and front LED lights",
      "AI-generated render: Orbact",
    ),
    width: 1344,
    height: 840,
  },
  buildRobotCar: {
    ...photo(
      "buildRobotCar",
      "AI-generated render, not a photo: a two-deck robot car on a workbench, labelled with its ESP32 development board, motor driver module, Li-ion battery pack, DC gear motors, ultrasonic distance sensor and line tracking sensors",
      "AI-generated render: Orbact",
    ),
    width: 1344,
    height: 840,
  },
  buildDrone: {
    ...photo(
      "buildDrone",
      "AI-generated render, not a photo: a mini quadcopter on a cutting mat, labelled with its ESP32-C microcontroller, micro FPV camera, IMU sensor, 1S LiPo battery, propellers and propeller guards",
      "AI-generated render: Orbact",
    ),
    width: 1344,
    height: 840,
  },
  buildSmartHome: {
    ...photo(
      "buildSmartHome",
      "AI-generated render, not a photo: a cut-away model house on a wooden base, labelled with an Arduino Uno, a relay module, automatic lights, a fan and heater for cooling and heating, a voice control module and an OLED display",
      "AI-generated render: Orbact",
    ),
    width: 1344,
    height: 840,
  },
  // Orbact automation agents: flow-diagram covers drawn from each project's README.
  buildIntakeAgent: photo(
    "buildIntakeAgent",
    "Illustration, not a screenshot: a flow diagram of website form, hosted form and Gmail inquiries go through validation to a Gemini step that scores the lead, then to a branded reply draft, a Telegram alert and a Google Sheets CRM",
    "Illustration: Orbact",
  ),
  buildRenewalQuote: photo(
    "buildRenewalQuote",
    "Illustration, not a screenshot: a flow diagram of a daily scan of renewals and quotes, an AI draft with compliance tripwires, a licensed person who approves, then sending and an audit log, with client replies sorted and a person alerted",
    "Illustration: Orbact",
  ),
  buildAppointmentScheduler: photo(
    "buildAppointmentScheduler",
    "Illustration, not a screenshot: a flow diagram of a booking page or email request, a free/busy check on Google Calendar, the guest confirming a slot that is re-checked live, then the invite with Meet and reminders 24 hours and 1 hour before",
    "Illustration: Orbact",
  ),
  buildReviewAgent: photo(
    "buildReviewAgent",
    "Illustration, not a screenshot: a flow diagram of a review pasted by the front desk into a sheet, Gemini drafting from stars and text only, a reply guard checked in code, staff approval, then copy and paste to the Google profile, with urgent reviews flagged",
    "Illustration: Orbact",
  ),
  buildFollowUp: photo(
    "buildFollowUp",
    "Illustration, not a screenshot: a flow diagram of a quiet lead in a Sheets CRM, an AI email written from CRM facts, guardrails checked in code, sending in the lead's hours, and a reply watcher that stops the sequence on a reply, opt-out, bounce or booking",
    "Illustration: Orbact",
  ),
  buildReceptionist: photo(
    "buildReceptionist",
    "Illustration, not a screenshot: a flow diagram of a caller reaching a Vapi voice agent, n8n routing each event to a Google Calendar booking, a message in Google Sheets or an emergency alert on Telegram, with transfer to the on-call tech",
    "Illustration: Orbact",
  ),
  buildEmailResponder: photo(
    "buildEmailResponder",
    "Illustration, not a screenshot: a flow diagram of a new Gmail message going to a decision step that answers routine email, drafts the rest for a person or holds what should not be sent, all logged with a daily report",
    "Illustration: Orbact",
  ),
  buildMissedCall: photo(
    "buildMissedCall",
    "Illustration, not a screenshot: a flow diagram of a caller reaching a Twilio number that rings the owner, a text in seconds when there is no answer, then a Gemini SMS assistant that books the estimate, escalates to the owner on Telegram and logs to a Sheets CRM",
    "Illustration: Orbact",
  ),
  buildWhatsAppAgent: photo(
    "buildWhatsAppAgent",
    "Illustration, not a screenshot: a flow diagram of a WhatsApp text going to a support agent on Claude Haiku that replies in English or Urdu and logs the chat, using menu and FAQ data, saving orders and alerting a person on Slack, with a fallback reply if the AI errors",
    "Illustration: Orbact",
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
