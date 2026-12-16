import type { Work, WorksPage } from "../types";
import { images } from "../media";

/**
 * Orbact builds: real systems Orbact built itself, labelled "Orbact build", never client work.
 * Facts come from each project's own code and README, or from the founder's own description.
 * Case-study sections stay empty where nothing is documented yet; the page skips them.
 */
const builds: Work[] = [
  {
    slug: "research-write-article-agent",
    title: "Research & Write Article Agent",
    status: "build",
    summary:
      "Three AI agents that plan, write and edit a full article on any topic, then hand back a draft to read and export as Markdown or PDF.",
    services: ["agentic-ai"],
    industry: "Content and marketing",
    deliverables: ["Multi-agent workflow", "Web app", "Markdown and PDF export"],
    stack: ["Python", "CrewAI", "OpenAI API", "Streamlit"],
    hero: images.buildArticleAgent,
    challenge: ["A good article needs research, structure, writing and an edit pass, and doing all four by hand takes hours."],
    approach: [
      "Split the job between three agents, each with one role: plan, write, edit.",
      "Run them in order, so each agent works from the one before it.",
    ],
    system: [
      "A web app where you type a topic and start the run.",
      "A planner agent that researches the topic and outlines the article.",
      "A writer agent that drafts the article in Markdown from that plan.",
      "An editor agent that checks grammar, tone and consistency.",
      "Export of the final article as Markdown or PDF.",
    ],
    checkpoints: ["The result is a draft to read and edit. Nothing is published anywhere on its own."],
    outcome: ["A working multi-agent writing pipeline, from topic to edited draft, in one app."],
    seo: {
      title: "Research & Write Article Agent (Orbact build)",
      description: "An Orbact build: planner, writer and editor agents that turn a topic into an edited article draft.",
    },
  },
  {
    slug: "robot-pathfinding-simulator",
    title: "Autonomous robot pathfinding simulator",
    status: "build",
    summary:
      "A 2D robot simulator that finds the shortest route around obstacles on a grid, drives the robot along it and logs every move.",
    services: ["robotics"],
    industry: "Robotics",
    deliverables: ["Path planner", "2D simulator", "Movement log", "Automated tests"],
    stack: ["Python", "Tkinter", "Breadth-first search"],
    hero: images.buildPathfinding,
    challenge: ["A mobile robot has to reach its goal without hitting obstacles, and know when no route exists."],
    approach: [
      "Start with simple position tracking and manual control, then add automatic routes.",
      "Plan the shortest path on a grid with breadth-first search.",
      "Test the planner automatically, including goals that can't be reached.",
    ],
    system: [
      "A grid map with obstacles and a robot shown in a desktop window.",
      "A planner that finds the shortest obstacle-free path, or reports that none exists.",
      "Motion along the planned path, drawn as the robot moves.",
      "A CSV log of every move for review.",
    ],
    checkpoints: [],
    outcome: ["The core of robot navigation: planning a route, following it and detecting when a goal can't be reached."],
    seo: {
      title: "Autonomous robot pathfinding simulator (Orbact build)",
      description: "An Orbact build: obstacle-aware shortest-path planning and motion for a simulated mobile robot.",
    },
  },
  {
    slug: "multi-agent-job-application-crew",
    title: "Multi-agent job application crew",
    status: "build",
    summary:
      "Four AI agents that read a job posting and a candidate's resume, then tailor the resume to the role and prepare them for the interview, using only what the candidate has actually done.",
    services: ["agentic-ai"],
    industry: "Recruitment",
    deliverables: ["Multi-agent workflow", "Web app", "Tailored resume", "Interview prep notes"],
    stack: ["Python", "CrewAI", "OpenAI API", "Serper search", "Streamlit"],
    hero: images.buildPlaceholder,
    challenge: ["Tailoring a resume to each job and preparing for each interview is slow, and easy to overdo with claims that aren't true."],
    approach: [
      "Give each agent one job: read the posting, profile the candidate, rewrite the resume, prepare the interview.",
      "Ground every agent in the candidate's own resume, GitHub and notes, and instruct them to use only what those sources document.",
    ],
    system: [
      "A web app that takes a job posting link, a resume file (PDF, Word, text or Markdown), a GitHub link and a short personal write-up.",
      "A research agent that pulls the requirements out of the job posting.",
      "A profiler agent that collects the candidate's skills and experience from their own sources.",
      "A resume agent that rewrites the resume for the role.",
      "An interview agent that prepares likely questions and talking points.",
    ],
    checkpoints: ["The candidate reads the tailored resume and the interview notes and decides what to use. Nothing is sent to an employer."],
    outcome: ["A full application workflow in one run, from job posting to tailored resume and interview prep."],
    seo: {
      title: "Multi-agent job application crew (Orbact build)",
      description: "An Orbact build: four AI agents that tailor a resume to a job posting and prepare for the interview.",
    },
  },
  {
    slug: "multi-agent-customer-support",
    title: "Multi-agent customer support",
    status: "build",
    summary:
      "A support agent researches and answers a customer's question, and a second agent reviews the reply for accuracy and tone before it is shown.",
    services: ["agentic-ai", "ai-automation"],
    industry: "Customer support",
    deliverables: ["Multi-agent workflow", "Web app", "Documentation lookup"],
    stack: ["Python", "CrewAI", "OpenAI API", "Streamlit"],
    hero: images.buildPlaceholder,
    challenge: ["Support answers need to be correct, complete and friendly, every time, even when the team is busy."],
    approach: [
      "Give one agent the job of answering, and a second agent the job of checking that answer.",
      "Ground answers in the product's own documentation, read straight from its website.",
    ],
    system: [
      "A web app where a customer's question is entered.",
      "A support agent that searches and reads the documentation, then writes a reply.",
      "A quality agent that reviews the reply for accuracy, tone and completeness.",
      "Shared memory so the agents work from the same context.",
    ],
    checkpoints: ["Replies are shown for a person to read. Nothing is sent to a customer on its own."],
    outcome: ["A two-step answer-and-review pattern that a support team could put in front of real tickets."],
    seo: {
      title: "Multi-agent customer support (Orbact build)",
      description: "An Orbact build: one AI agent answers from the documentation, a second reviews the reply.",
    },
  },
  {
    slug: "ai-meeting-notes-generator",
    title: "AI meeting notes generator",
    status: "build",
    summary:
      "Turns a meeting recording into a transcript, a summary, action items and key topics, with every step running locally on your own machine.",
    services: ["custom-ai-engineering", "ai-automation"],
    industry: "Business operations",
    deliverables: ["Transcription", "Summaries", "Action items", "Web app and API"],
    stack: ["Python", "Whisper", "LLaMA 2", "Ollama", "FastAPI", "Streamlit"],
    hero: images.buildPlaceholder,
    challenge: ["Writing up notes and action items after every meeting takes time, and many teams can't send recordings to an outside service."],
    approach: [
      "Transcribe with Whisper and summarise with a LLaMA model, both running locally.",
      "Keep the web app and the processing API separate.",
    ],
    system: [
      "A web app for uploading MP3 or WAV recordings.",
      "An API that runs the transcription with Whisper.",
      "A local LLaMA model, through Ollama, that writes the summary, action items and key topics.",
      "Export of the notes as text or Markdown.",
    ],
    checkpoints: ["Notes are shown for a person to check and edit before they're exported or shared."],
    outcome: ["Meeting notes without the audio ever leaving the machine."],
    seo: {
      title: "AI meeting notes generator (Orbact build)",
      description: "An Orbact build: local transcription and summaries of meeting recordings, with action items.",
    },
  },
  {
    slug: "code-review-assistant",
    title: "Code review assistant",
    status: "build",
    summary:
      "Reviews code for bugs, quality, performance and security using a CodeLlama model that runs locally, so the code never leaves the machine.",
    services: ["custom-ai-engineering"],
    industry: "Software development",
    deliverables: ["Review engine", "Web app and API", "Markdown export"],
    stack: ["Python", "CodeLlama", "Ollama", "FastAPI", "Streamlit"],
    hero: images.buildPlaceholder,
    challenge: ["A second pair of eyes on code catches problems early, but private code often can't be sent to a cloud service."],
    approach: [
      "Run a code model locally through Ollama, behind a small API.",
      "Offer focused review types, so each review looks for one kind of problem.",
    ],
    system: [
      "A web app where code is pasted and a review type is chosen: bugs, quality, performance, security or general.",
      "An API that sends the code to a local CodeLlama model.",
      "Results with code statistics, a session history and Markdown export.",
      "Live health checks on the API and the model.",
    ],
    checkpoints: ["The tool only suggests. A developer reads every suggestion and decides what to change; it never edits the code."],
    outcome: ["Private, on-machine code reviews, with the developer in charge of every change."],
    seo: {
      title: "Code review assistant (Orbact build)",
      description: "An Orbact build: local AI code reviews for bugs, quality, performance and security.",
    },
  },
  {
    slug: "product-review-analyzer",
    title: "Product review analyzer",
    status: "build",
    summary:
      "Reads product reviews one at a time or in bulk from a CSV file, and reports each one's sentiment, topic and summary, with charts across the whole set.",
    services: ["custom-ai-engineering", "ai-automation"],
    industry: "E-commerce",
    deliverables: ["Review analysis", "Batch processing", "Dashboard", "CSV export"],
    stack: ["Python", "Mistral", "Ollama", "FastAPI", "Streamlit", "Plotly", "Pandas"],
    hero: images.buildPlaceholder,
    challenge: ["Hundreds of reviews hold useful feedback, but nobody has time to read them all."],
    approach: [
      "Analyse each review with a Mistral model running locally.",
      "Process uploaded files asynchronously, so large batches don't block the app.",
    ],
    system: [
      "A web app for a single review or a CSV file of many.",
      "A local Mistral model that labels sentiment and topic and writes a short summary.",
      "Charts of sentiment and topics across the set, with filters and search.",
      "Export of the results as CSV or a summary text file.",
    ],
    checkpoints: ["The analyzer only reports. People decide what to do with the feedback."],
    outcome: ["A quick read of what customers are saying, across a whole set of reviews."],
    seo: {
      title: "Product review analyzer (Orbact build)",
      description: "An Orbact build: local AI analysis of product reviews, one at a time or in bulk, with charts.",
    },
  },
  {
    slug: "medical-notes-structuring-assistant",
    title: "Medical notes structuring assistant",
    status: "build",
    summary:
      "Pulls symptoms, diagnoses, medications and follow-up instructions out of free-text clinical notes into structured data, using a LLaMA model that runs locally.",
    services: ["custom-ai-engineering"],
    industry: "Healthcare",
    deliverables: ["Extraction engine", "Batch processing", "Web app and API", "CSV and JSON export"],
    stack: ["Python", "LLaMA", "Ollama", "FastAPI", "Streamlit"],
    hero: images.buildPlaceholder,
    challenge: ["Clinical notes are written as free text, which makes them hard to search, count or move into other systems."],
    approach: [
      "Run the language model locally, so notes don't go to an outside service.",
      "Extract a fixed set of fields, so every note comes out in the same shape.",
    ],
    system: [
      "A web app for a single note or a CSV file of many.",
      "A local LLaMA model that extracts symptoms, diagnoses, medications and follow-up instructions.",
      "Progress tracking for batches, and health checks on the API and the model.",
      "Export of the structured results as CSV or JSON.",
    ],
    checkpoints: [
      "Results are shown on screen for a person to check before they're exported.",
      "It only restructures what the note says. It gives no medical advice and makes no clinical decisions.",
    ],
    outcome: ["Free-text notes turned into consistent, structured records, without the notes leaving the machine."],
    seo: {
      title: "Medical notes structuring assistant (Orbact build)",
      description: "An Orbact build: local AI extraction of symptoms, diagnoses, medications and follow-ups from clinical notes.",
    },
  },
  {
    slug: "smart-electric-quad-bike",
    title: "Smart electric quad bike",
    status: "build",
    summary: "An electric quad bike Orbact built, with a Raspberry Pi on board running computer vision.",
    services: ["robotics"],
    industry: "Mobility",
    deliverables: ["Hardware prototype", "Computer vision"],
    stack: ["Raspberry Pi"],
    hero: images.buildPlaceholder,
    challenge: [],
    approach: [],
    system: ["An electric quad bike platform.", "A Raspberry Pi on board, running computer vision."],
    checkpoints: [],
    outcome: [],
    seo: {
      title: "Smart electric quad bike (Orbact build)",
      description: "An Orbact build: an electric quad bike with a Raspberry Pi running computer vision on board.",
    },
  },
  {
    slug: "esp32-robot-car",
    title: "ESP32 robot car",
    status: "build",
    summary: "A four-motor robot car built around an ESP32-S3, with sensors and LEDs, as a base for bringing AI onto a moving robot.",
    services: ["robotics"],
    industry: "Mobile robotics",
    deliverables: ["Hardware prototype", "Firmware"],
    stack: ["ESP32-S3"],
    hero: images.buildPlaceholder,
    challenge: [],
    approach: [],
    system: [
      "An ESP32-S3 microcontroller as the robot's controller.",
      "Four gear motors driving the wheels.",
      "Sensors and LEDs, wired on a breadboard.",
    ],
    checkpoints: [],
    outcome: ["Next on the plan: a feedback loop for the motors, and possibly a custom circuit board."],
    seo: {
      title: "ESP32 robot car (Orbact build)",
      description: "An Orbact build: a four-motor robot car on an ESP32-S3 with sensors and LEDs.",
    },
  },
  {
    slug: "esp32-camera-drone",
    title: "ESP32 camera drone",
    status: "build",
    summary: "A drone built around an ESP32-C board, carrying a camera module.",
    services: ["robotics"],
    industry: "Drones",
    deliverables: ["Hardware prototype"],
    stack: ["ESP32-C", "Camera module"],
    hero: images.buildPlaceholder,
    challenge: [],
    approach: [],
    system: ["A drone built around an ESP32-C board.", "A camera module on board."],
    checkpoints: [],
    outcome: [],
    seo: {
      title: "ESP32 camera drone (Orbact build)",
      description: "An Orbact build: a drone on an ESP32-C board with a camera module.",
    },
  },
  {
    slug: "arduino-smart-home",
    title: "Smart home automation with Arduino",
    status: "build",
    summary: "A home automation system built on an Arduino.",
    services: ["robotics"],
    industry: "Smart home",
    deliverables: ["Hardware prototype"],
    stack: ["Arduino"],
    hero: images.buildPlaceholder,
    challenge: [],
    approach: [],
    system: ["An Arduino running the home automation."],
    checkpoints: [],
    outcome: [],
    seo: {
      title: "Smart home automation with Arduino (Orbact build)",
      description: "An Orbact build: a home automation system built on an Arduino.",
    },
  },
];

/** Concept entries: no client, no delivery, no numbers. */
const concepts: Work[] = [
  {
    slug: "vision-inspection-cell",
    title: "Machine-vision inspection cell",
    status: "concept",
    summary:
      "A concept for a camera-based station that checks parts on a conveyor, flags suspected defects and keeps an operator in charge of every reject decision.",
    services: ["robotics", "custom-ai-engineering"],
    industry: "Manufacturing",
    deliverables: ["System architecture", "Vision pipeline", "Operator interface", "Simulation plan"],
    stack: ["Python", "OpenCV", "YOLO", "ROS 2", "Edge AI hardware"],
    hero: images.workVision,
    challenge: [
      "Manual visual inspection is slow, tiring and inconsistent across shifts.",
      "Defects that slip through are found late, when they cost more to fix.",
    ],
    approach: [
      "Start in simulation and on recorded images before touching the line.",
      "Test detection on real part images, including hard cases such as glare and partial occlusion.",
      "Keep the line's existing controls in place: the cell advises, the operator decides.",
    ],
    system: [
      "A camera and lighting rig above the conveyor, triggered by a part sensor.",
      "An on-device detection model that classifies each part and marks suspected defects.",
      "An operator screen showing the image, the detection boxes and a confidence score.",
      "Logged results for traceability and later retraining.",
    ],
    checkpoints: [
      "Every suspected defect is confirmed or overridden by an operator before a part is rejected.",
      "Low-confidence results go to manual inspection by default.",
      "A physical stop and a software disable are available at all times.",
    ],
    outcome: [
      "Shows how vision checks can support inspectors rather than replace them.",
      "Sets out a clear path from simulation to a supervised pilot on a real line.",
    ],
    seo: {
      title: "Machine-vision inspection cell (concept)",
      description:
        "A concept build: camera-based part inspection with an operator confirming every reject decision.",
    },
  },
  {
    slug: "lead-qualification-agent",
    title: "Lead-qualification agent with human handoff",
    status: "concept",
    summary:
      "A concept for an agent that answers new enquiries, gathers the details that matter, updates the CRM and hands qualified leads to a person to confirm the call.",
    services: ["agentic-ai", "ai-automation"],
    industry: "Real estate",
    deliverables: ["Agent design", "CRM integration", "Handoff workflow", "Conversation tests"],
    stack: ["LLM API", "LangGraph", "n8n", "PostgreSQL", "TypeScript"],
    hero: images.workAgent,
    challenge: [
      "New enquiries arrive at all hours across web forms and messaging channels.",
      "Slow first replies and inconsistent qualification let good leads go cold.",
    ],
    approach: [
      "Map the questions a person asks to qualify a lead, and the point where a person should take over.",
      "Give the agent narrow tools: read the calendar, write to the CRM, notify the team. Nothing else.",
      "Test against realistic conversations, including off-topic, abusive and ambiguous ones.",
    ],
    system: [
      "An agent on the website and messaging channels that answers questions from approved content.",
      "Structured capture of contact details, needs and timing into the CRM.",
      "Fit scoring against criteria the team defines and can change.",
      "Handoff to a named person with a summary of the conversation.",
    ],
    checkpoints: [
      "The agent never confirms prices, contracts or commitments; it hands those to a person.",
      "Every booked call is confirmed by a team member.",
      "The agent says it is an AI and offers a person at any point.",
    ],
    outcome: [
      "Shows how first replies can be fast without giving up human judgment.",
      "Keeps the CRM consistent because every lead is captured the same way.",
    ],
    seo: {
      title: "Lead-qualification agent (concept)",
      description:
        "A concept build: an AI agent that qualifies enquiries and hands every booked call to a person.",
    },
  },
  {
    slug: "order-to-operations-automation",
    title: "Order-to-operations automation",
    status: "concept",
    summary:
      "A concept for workflows that move each new order into inventory, fulfilment and reporting without copy-paste, with a person approving the exceptions.",
    services: ["ai-automation", "custom-ai-engineering"],
    industry: "E-commerce",
    deliverables: ["Workflow map", "Integrations", "Exception queue", "Daily report"],
    stack: ["n8n", "REST APIs", "Webhooks", "PostgreSQL", "Python"],
    hero: images.workAutomation,
    challenge: [
      "Orders, stock levels and reports live in separate tools that don't talk to each other.",
      "Staff re-key the same data several times a day, and mistakes travel downstream.",
    ],
    approach: [
      "Map every step an order takes today and mark which steps follow rules and which need judgment.",
      "Automate the rule-based steps first, and use AI only to read unstructured input such as emailed orders.",
      "Build on the store, spreadsheet and accounting tools already in place.",
    ],
    system: [
      "An event-driven workflow triggered by each new order.",
      "Inventory and fulfilment updates through each tool's own API.",
      "An exception queue for anything that doesn't match the rules.",
      "A daily summary report pulled from the connected data.",
    ],
    checkpoints: [
      "Exceptions such as stock mismatches or unusual orders wait for a person to approve them.",
      "Refunds and customer messages are never sent without review.",
      "Every automated step is logged so it can be checked and replayed.",
    ],
    outcome: [
      "Shows how repetitive order admin can run on its own while people handle the exceptions.",
      "Sets up the data flow that a planning agent or warehouse automation could build on later.",
    ],
    seo: {
      title: "Order-to-operations automation (concept)",
      description:
        "A concept build: connected order, inventory and reporting workflows with human-approved exceptions.",
    },
  },
];

/** Orbact builds first, concepts after. In Sanity the order field decides. */
export const works: Work[] = [...builds, ...concepts];

export const worksPage: WorksPage = {
  hero: {
    tag: "Works",
    title: "Selected work",
    lead: "Systems we've built ourselves, plus a few concept builds, while our client portfolio grows. Each one is labelled as an Orbact build or a concept.",
  },
  seo: {
    title: "Works — Orbact",
    description:
      "Orbact builds and concept builds across robotics, AI agents and automation, each clearly labelled.",
  },
};
