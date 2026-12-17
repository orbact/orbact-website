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
    hero: images.buildJobCrew,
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
    hero: images.buildSupport,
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
    hero: images.buildMeetingNotes,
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
    hero: images.buildCodeReview,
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
    hero: images.buildProductReviews,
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
    hero: images.buildMedicalNotes,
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
    summary:
      "An electric quad bike Orbact built, with a BLDC motor, a touch screen dashboard and a Raspberry Pi on board running computer vision.",
    services: ["robotics"],
    industry: "Mobility",
    deliverables: ["Hardware prototype", "Computer vision", "Touch screen dashboard"],
    stack: ["Raspberry Pi", "BLDC motor", "Motor controller", "IPS touch screen"],
    hero: images.buildQuadBike,
    challenge: [],
    approach: [],
    system: [
      "A Raspberry Pi on board, running computer vision.",
      "A BLDC motor, run by a motor controller and a handlebar throttle.",
      "An IPS touch screen on the handlebars as the dashboard.",
      "Front LED lights.",
    ],
    checkpoints: [],
    outcome: [],
    seo: {
      title: "Smart electric quad bike (Orbact build)",
      description:
        "An Orbact build: an electric quad bike with a BLDC motor, a touch screen dashboard and a Raspberry Pi running computer vision.",
    },
  },
  {
    slug: "esp32-robot-car",
    title: "ESP32 robot car",
    status: "build",
    summary:
      "A four-wheel robot car on an ESP32-S3, with an ultrasonic distance sensor and line tracking sensors, as a base for bringing AI onto a moving robot.",
    services: ["robotics"],
    industry: "Mobile robotics",
    deliverables: ["Hardware prototype", "Firmware"],
    stack: ["ESP32-S3", "Motor driver", "Ultrasonic sensor", "Line tracking sensors"],
    hero: images.buildRobotCar,
    challenge: [],
    approach: [],
    system: [
      "An ESP32-S3 development board as the controller, on a two-deck chassis.",
      "Four DC gear motors driving the wheels through a motor driver module.",
      "An ultrasonic distance sensor at the front and line tracking sensors underneath.",
      "A Li-ion battery pack for power.",
    ],
    checkpoints: [],
    outcome: ["Next on the plan: a feedback loop for the motors, and possibly a custom circuit board."],
    seo: {
      title: "ESP32 robot car (Orbact build)",
      description:
        "An Orbact build: a four-wheel robot car on an ESP32-S3 with DC gear motors, an ultrasonic distance sensor and line tracking sensors.",
    },
  },
  {
    slug: "esp32-camera-drone",
    title: "ESP32 camera drone",
    status: "build",
    summary:
      "A mini quadcopter built around an ESP32-C board, with a micro FPV camera and an IMU that senses its motion.",
    services: ["robotics"],
    industry: "Drones",
    deliverables: ["Hardware prototype"],
    stack: ["ESP32-C", "Micro FPV camera", "IMU", "1S LiPo battery"],
    hero: images.buildDrone,
    challenge: [],
    approach: [],
    system: [
      "An ESP32-C microcontroller as the drone's controller.",
      "A micro FPV camera at the front.",
      "An IMU sensor (gyroscope and accelerometer) on the board.",
      "Four guarded propellers on a mini quadcopter chassis, powered by a 1S LiPo battery.",
    ],
    checkpoints: [],
    outcome: [],
    seo: {
      title: "ESP32 camera drone (Orbact build)",
      description: "An Orbact build: a mini quadcopter on an ESP32-C board with a micro FPV camera and an IMU.",
    },
  },
  {
    slug: "arduino-smart-home",
    title: "Smart home automation with Arduino",
    status: "build",
    summary:
      "A model house run by an Arduino Uno that switches the lights, cooling and heating through relays, with voice control and an OLED display.",
    services: ["robotics"],
    industry: "Smart home",
    deliverables: ["Hardware prototype", "Scale model house"],
    stack: ["Arduino Uno", "Relay module", "Voice control module", "OLED display"],
    hero: images.buildSmartHome,
    challenge: [],
    approach: [],
    system: [
      "An Arduino Uno as the controller.",
      "A relay module switching the house's devices.",
      "Automatic lights control, and cooling and heating with a fan and a heater.",
      "Voice control, and an OLED display on the control panel.",
    ],
    checkpoints: [],
    outcome: [],
    seo: {
      title: "Smart home automation with Arduino (Orbact build)",
      description:
        "An Orbact build: a model house on an Arduino Uno with relay-switched lights, cooling and heating, voice control and an OLED display.",
    },
  },
];

/**
 * Orbact automation agents: n8n builds, written only from each project's own README.
 * Built and tested, not running for clients: each outcome says where it stands.
 * The WhatsApp agent is last so it can be dropped on its own.
 */
const agents: Work[] = [
  {
    slug: "ai-intake-agent",
    title: "AI intake agent",
    status: "build",
    summary:
      "Answers every new inquiry in minutes: it filters spam, scores the lead with AI, drafts an on-brand reply, logs it to a CRM sheet and pings the owner only for hot and warm leads.",
    services: ["ai-automation", "agentic-ai"],
    industry: "Sales and lead intake",
    deliverables: ["n8n workflows", "Hosted intake form", "Website form embed", "Google Sheets CRM", "Setup guide"],
    stack: ["n8n (self-hosted)", "Google Gemini", "Google Sheets", "Gmail", "Telegram Bot API", "Cal.com", "Cloudflare Tunnel"],
    hero: images.buildIntakeAgent,
    challenge: [
      "Inquiries arrive from a website, forms and email, and each one needs a quick reply, a judgement on how serious it is and a record in the CRM.",
    ],
    approach: [
      "Use AI for the judgement call only: a score from 0 to 100, a Hot, Warm, Cold or Spam tier, a summary and a next step.",
      "Keep a rule-based fallback, so leads are still scored when the AI is unavailable.",
      "Save replies as Gmail drafts for review by default, with sending on its own as an option.",
    ],
    system: [
      "Captures inquiries from a website webhook, a branded hosted form and, optionally, a Gmail inbox.",
      "Validates each one and filters out bots, disposable emails and vendor spam.",
      "Google Gemini qualifies the lead: score, tier, summary and next step.",
      "Writes a personalised, on-brand reply with a booking button.",
      "Sends a Telegram alert for hot and warm leads.",
      "Logs every lead to a Google Sheets CRM.",
      "A companion workflow follows up on day 3 and day 6 and sends a daily 9:00 digest.",
    ],
    checkpoints: [
      "Replies wait as Gmail drafts for a person to review by default; sending on its own is a setting the business chooses.",
      "Any failed run sends an alert on Telegram.",
    ],
    outcome: ["Built and tested on Orbact's own setup with sample hot, warm, cold, spam and invalid leads. Not yet running for a client."],
    seo: {
      title: "AI intake agent (Orbact build)",
      description: "An Orbact build: an n8n agent that qualifies new inquiries with AI, drafts the reply and logs every lead.",
    },
  },
  {
    slug: "renewal-quote-follow-up-agent",
    title: "Renewal and quote follow-up agent",
    status: "build",
    summary:
      "Reads an insurance agency's renewal list and open quotes, drafts reminders and follow-ups at the right time, and waits for a licensed person to approve every message.",
    services: ["agentic-ai", "ai-automation"],
    industry: "Insurance agencies",
    deliverables: ["Five n8n workflows", "Approval page", "Agency Google Sheet", "Owner digest", "Safety notes for buyers"],
    stack: ["n8n (self-hosted)", "Gmail", "Google Sheets", "Google Gemini", "Node.js"],
    hero: images.buildRenewalQuote,
    challenge: [
      "Independent insurance agencies have to chase renewals, open quotes and missing documents on time, and every message to a client has to be right.",
    ],
    approach: [
      "Make human approval the default: nothing reaches a client without a row approved by a named person.",
      "Handle opt-outs with fixed rules rather than AI, and re-check them right before every send.",
      "Fall back to a vetted template, labelled as such, when the AI is down or over quota.",
    ],
    system: [
      "Each weekday at 8:00 it finds renewals due in 60, 30, 14 and 7 days, quotes with no reply after 3, 7 and 14 days, and missing documents.",
      "Gemini drafts each email, and compliance tripwires flag risky wording.",
      "A licensed person opens the approval page, edits if needed, and approves or rejects. Their name is recorded.",
      "Every 15 minutes, approved emails go out inside the send window, and the sheet and audit log are stamped.",
      "Every 5 minutes, client replies are read: STOP marks Do Not Contact, out-of-office is ignored, and the rest is sorted and the reviewer alerted. Any reply pauses that client's automation.",
      "A weekday digest tells the owner what waits for approval, which replies need a person, and which renewals and quotes need attention.",
    ],
    checkpoints: [
      "Every message waits for a licensed person to approve it.",
      "It never quotes, advises on coverage or binds.",
      "Dollar amounts, percentages, coverage assurances and binding language are flagged on the card the reviewer approves.",
      "Each draft has a fixed key, so a rerun never drafts or sends twice.",
    ],
    outcome: ["Built and tested on a demo workbook of fake data, with 11 automated logic tests. Not yet running for an agency."],
    seo: {
      title: "Renewal and quote follow-up agent (Orbact build)",
      description: "An Orbact build: renewal and quote follow-ups for insurance agencies, with a licensed person approving every message.",
    },
  },
  {
    slug: "ai-appointment-scheduler",
    title: "AI appointment scheduler",
    status: "build",
    summary:
      "Turns a request to meet into a confirmed calendar event: a branded booking page offers only approved free times, and the event is created only after the guest confirms.",
    services: ["ai-automation", "agentic-ai"],
    industry: "Scheduling",
    deliverables: ["n8n workflows", "Branded booking page", "Admin dashboard", "Reminders and reschedule links", "AI inbox assistant"],
    stack: ["n8n", "Google Calendar", "Google Meet", "Google Gemini", "JavaScript"],
    hero: images.buildAppointmentScheduler,
    challenge: ["Booking a meeting by email takes rounds of back-and-forth, and sharing a calendar can expose private details."],
    approach: [
      "Work out free times in code, from working hours, buffers, minimum notice, blackout dates and the guest's timezone.",
      "Re-check the slot live just before writing, so there are no double bookings.",
      "Start in shadow mode, where nothing is written to the calendar.",
    ],
    system: [
      "A branded page with the configured meeting types; requests that arrive by email are classified by Gemini.",
      "Checks availability with Google Calendar free/busy, across one or more calendars.",
      "Offers approved slots only.",
      "Creates the event, with a Google invite and Meet link, once the guest confirms.",
      "Sends a branded confirmation and reminders 24 hours and 1 hour before.",
      "One-click links reschedule or cancel the same event and notify both sides.",
      "A dashboard shows booking completion rate, no-show rate, time saved, errors and a run log.",
    ],
    checkpoints: [
      "Only free start times leave the system: never event titles, attendees or busy blocks.",
      "The AI never writes to the calendar, and its email replies are drafts by default.",
      "A guest with no suitable time gets a form, and low-confidence emails go to a person.",
      "Failures email the owner, and every run is logged.",
    ],
    outcome: ["Built and checked with a slot-engine self-test and page previews on synthetic data. Shadow mode is the default. Not yet running for a client."],
    seo: {
      title: "AI appointment scheduler (Orbact build)",
      description: "An Orbact build: a booking page and n8n engine that offers only approved free times and confirms before booking.",
    },
  },
  {
    slug: "review-reply-agent",
    title: "Review reply agent",
    status: "build",
    summary:
      "Drafts privacy-safe replies to new Google reviews for dental practices and skin clinics. A staff member approves every reply, and the agent never posts by itself.",
    services: ["agentic-ai", "ai-automation"],
    industry: "Dental and skin clinics",
    deliverables: ["Five n8n workflows", "Approval page", "Review request emails", "Weekly report", "Safety notes"],
    stack: ["n8n (self-hosted)", "Google Sheets", "Gmail", "Google Gemini"],
    hero: images.buildReviewAgent,
    challenge: ["Every Google review deserves a reply, but a clinic's reply must never confirm that someone is a patient or mention their care."],
    approach: [
      "Enforce a safe-reply rule twice: in the AI prompt, then again in code.",
      "Send only the stars and the review text to the AI; reviewer names never leave the sheet.",
      "Work without the Google Business Profile API, which needs manual approval, so staff copy and paste approved replies.",
    ],
    system: [
      "Staff paste a new review into the Reviews tab, and within 15 minutes a draft reply is written.",
      "Drafts that mention a patient, appointment, treatment, name, date, service or doctor are replaced with a vetted safe reply.",
      "One and two-star reviews, legal threats, privacy complaints and possible harm are marked Urgent, and the owner is emailed.",
      "A phone-friendly approval page to read, edit, approve or reject. Approval is refused if an edit breaks the rule.",
      "Approved replies get a Copy button and a link to Google; staff paste them and mark them as posted.",
      "Review requests go only to people who agreed to messages: one email and one reminder, with opt-outs honoured and a daily cap.",
      "A Monday report, and an audit log of every draft, approval and post with the person's name.",
    ],
    checkpoints: [
      "A staff member approves every reply, and the agent never posts to Google itself.",
      "Instructions hidden in a review are ignored and flagged.",
      "If the AI is down, the vetted safe reply is used and labelled.",
      "A failed run can never publish anything.",
    ],
    outcome: ["Built and tested against a demo workbook of 10 fake reviews. Not yet running for a practice."],
    seo: {
      title: "Review reply agent (Orbact build)",
      description: "An Orbact build: privacy-safe Google review replies for clinics, approved by staff before anything is posted.",
    },
  },
  {
    slug: "ai-sales-follow-up",
    title: "AI sales follow-up",
    status: "build",
    summary:
      "Writes the next email for every quiet lead from verified CRM facts, sends it inside the lead's business hours, and stops the moment the lead replies, opts out, bounces or books a call.",
    services: ["ai-automation", "agentic-ai"],
    industry: "Sales",
    deliverables: ["Six n8n workflows", "Google Sheets CRM template", "Lead intake API", "Weekly KPI report", "Runbook"],
    stack: ["n8n (self-hosted)", "Gmail", "Google Sheets", "Google Gemini or Groq", "Cal.com", "Cloudflare Tunnel"],
    hero: images.buildFollowUp,
    challenge: ["Leads go quiet, and following up by hand is easy to forget, to mistime, or to keep doing after someone has said no."],
    approach: [
      "Write each email only from verified CRM facts.",
      "Check every draft against guardrails before it can go out.",
      "Run in shadow, draft or send mode, so it can be tried safely first.",
    ],
    system: [
      "Every 15 minutes a sweeper picks the leads that are due and re-checks the inbox first.",
      "The AI writes the next email, the guardrails check it, and it is shadowed, drafted or sent.",
      "Emails go out inside the lead's business hours, and the CRM and log are updated.",
      "A watcher reads replies every minute and classifies them with rules and AI.",
      "A reply, opt-out, bounce or booked call stops the sequence; an out-of-office pauses it; the owner is alerted.",
      "An intake API for website forms, and a signed opt-out link page.",
      "A Monday report on reply rate, meetings booked and opt-out rate.",
    ],
    checkpoints: [
      "The sequence stops as soon as a lead replies, opts out, bounces or books.",
      "A lead without consent is turned away at intake.",
      "Any failure emails the owner and writes a log row.",
      "A setup check reports pass or fail for each connection.",
    ],
    outcome: ["Built with 54 automated tests and an end-to-end shadow run, in which nothing is sent. Not yet running for a client."],
    seo: {
      title: "AI sales follow-up (Orbact build)",
      description: "An Orbact build: AI follow-up emails for quiet leads that stop the moment a lead replies, opts out or books.",
    },
  },
  {
    slug: "ai-phone-receptionist",
    title: "AI phone receptionist",
    status: "build",
    summary:
      "An AI phone assistant for HVAC, heating and plumbing companies: it answers the calls the team can't take, checks for emergencies first, books visits and alerts the owner within seconds.",
    services: ["agentic-ai", "ai-automation"],
    industry: "HVAC and plumbing",
    deliverables: ["Voice agent prompt and setup", "n8n workflow", "Slot-finding logic", "Call simulator", "Customer guide and setup manual"],
    stack: ["Vapi", "n8n (self-hosted)", "Google Calendar", "Google Sheets", "Telegram", "Node.js"],
    hero: images.buildReceptionist,
    challenge: ["Trade companies miss calls while they're on a job or after hours, and an emergency can't wait for a callback."],
    approach: [
      "Check for an emergency before anything else.",
      "Re-check a slot before booking it, so the calendar is never double-booked.",
      "Fall back gracefully when the calendar can't be reached.",
    ],
    system: [
      "Unanswered and after-hours calls are forwarded to the Vapi voice agent, which opens with an AI and recording disclosure.",
      "One n8n webhook handles every event from the call.",
      "Checks open times within business hours and books the visit into Google Calendar.",
      "Takes messages into a Google Sheet.",
      "Flags emergencies to the owner on Telegram, and can transfer the caller to the on-call tech.",
      "Logs every finished call and alerts the owner.",
    ],
    checkpoints: [
      "Callers hear that they're talking to an AI and that the call is recorded.",
      "A keyword safety net backs up the emergency rules.",
      "Calls into the workflow are checked with a shared secret.",
    ],
    outcome: [
      "Workflow built and unit tested, with every step run offline against sample call data. Google Calendar, Sheets, Telegram and a phone number still have to be connected before the first real call.",
    ],
    seo: {
      title: "AI phone receptionist (Orbact build)",
      description: "An Orbact build: an AI voice receptionist for HVAC and plumbing that checks for emergencies and books visits.",
    },
  },
  {
    slug: "ai-email-responder",
    title: "AI email responder",
    status: "build",
    summary: "Answers routine customer email in minutes, drafts the rest for a person, and never sends what it should not.",
    services: ["ai-automation", "agentic-ai"],
    industry: "Customer service",
    deliverables: ["n8n workflows", "Google Sheets control sheet", "Daily report", "Test harness"],
    stack: ["n8n (self-hosted)", "Gmail", "Google Sheets", "Google Gemini", "Telegram (optional)"],
    hero: images.buildEmailResponder,
    challenge: ["Routine questions fill a customer inbox, and the emails that need a person get buried."],
    approach: [
      "Answer only what is routine, and draft everything else for a person.",
      "Start in draft-only mode, so nothing is sent until the business switches it on.",
    ],
    system: [
      "Reads new customer email from Gmail.",
      "Decides, with Gemini and a set of guardrails, whether to answer, draft for a person or hold.",
      "Keeps its settings and a log of every decision in a Google Sheet.",
      "Sends a daily report, with optional Telegram alerts.",
      "A test harness scores its decisions before it goes live.",
    ],
    checkpoints: ["Draft-only is the default: nothing is sent until the mode is set to live.", "Any failed run sends an alert."],
    outcome: ["Built, deployed to n8n and tested with its own harness. The workflows are switched off and in draft-only mode. Not yet running for a client."],
    seo: {
      title: "AI email responder (Orbact build)",
      description: "An Orbact build: answers routine customer email, drafts the rest for a person, and starts in draft-only mode.",
    },
  },
  {
    slug: "missed-call-text-back-agent",
    title: "Missed-call text-back agent",
    status: "build",
    summary:
      "When a roofing or solar company misses a call, the caller gets a text within seconds. An AI assistant qualifies the job, offers real free times from the owner's calendar, books the estimate and alerts the owner.",
    services: ["agentic-ai", "ai-automation"],
    industry: "Roofing and solar",
    deliverables: ["Four n8n workflows", "Google Sheets CRM", "Compliance notes", "Client onboarding questionnaire", "Call and text simulator"],
    stack: ["Twilio", "n8n (self-hosted)", "Google Gemini", "Google Sheets", "Google Calendar", "Telegram"],
    hero: images.buildMissedCall,
    challenge: ["Roofing and solar companies miss calls while they're on site, and each missed call can be a job waiting for an answer."],
    approach: [
      "Text back within seconds, with different wording for business hours, after hours and returning customers.",
      "Offer only real open times from the calendar, and re-check a slot before booking it.",
      "Keep every integration in one workflow, so a client's CRM can be swapped without touching the rest.",
    ],
    system: [
      "Detects a missed call, either by ringing the owner first or through the carrier's forwarding.",
      "Texts the caller, with no double texts when they redial.",
      "An AI SMS assistant collects the need, name, address and urgency, and for solar, home ownership and the electric bill.",
      "Books the estimate into Google Calendar.",
      "Escalates emergencies and requests to talk to a person to the owner at once.",
      "Keeps leads, calls and messages in a Google Sheets CRM.",
      "One follow-up to silent callers, day-before reminders and a daily 7 PM owner report.",
    ],
    checkpoints: [
      "STOP opt-outs, blocked numbers, quiet hours and a country allow-list are respected.",
      "The owner can take over any conversation by pausing the AI for that lead.",
      "Dry-run mode sends previews to the owner and nothing to customers.",
      "Any failure alerts on Telegram, and the AI has a fallback reply.",
    ],
    outcome: ["Built and tested with logic tests and a call and text simulator. US texting needs carrier registration in the client's name before it can go live."],
    seo: {
      title: "Missed-call text-back agent (Orbact build)",
      description: "An Orbact build: texts back missed callers in seconds, qualifies the job with AI and books the estimate.",
    },
  },
  {
    slug: "whatsapp-support-ordering-agent",
    title: "WhatsApp support and ordering agent",
    status: "build",
    summary:
      "Answers customers on WhatsApp around the clock, takes orders and hands difficult chats to a person. Built and tested with a pretend bakery.",
    services: ["agentic-ai", "ai-automation"],
    industry: "Retail and food",
    deliverables: ["n8n workflow", "Business info table", "Order capture", "Setup and new-client guides", "Test checklist"],
    stack: ["n8n", "WhatsApp Cloud API", "Claude Haiku", "n8n Data Tables", "Slack"],
    hero: images.buildWhatsAppAgent,
    challenge: [
      "Customers message small businesses on WhatsApp at all hours, asking the same questions and placing orders that someone has to write down.",
    ],
    approach: [
      "Answer from a simple table the owner edits, so changing an answer needs no code.",
      "Confirm each order with the customer before saving it.",
      "Hand anything sensitive to a person.",
    ],
    system: [
      "Receives WhatsApp messages and passes text messages to the AI agent.",
      "Answers questions on the menu, prices, hours, delivery, payment and returns from the business info table.",
      "Collects items, name, address and date, shows a summary with the correct total, and saves the order only after the customer says yes.",
      "Replies in English, Urdu or Roman Urdu.",
      "Sends the owner a Slack alert for angry customers, refunds, manager requests and questions it can't answer.",
      "Logs every message and reply.",
    ],
    checkpoints: [
      "It never invents prices, never promises refunds and never shares other customers' data.",
      "Off-topic and prompt-injection messages are refused.",
      "If the AI errors, the customer is told that a team member will reply shortly.",
    ],
    outcome: [
      "Tested on WhatsApp with the pretend bakery: 253 workflow runs and 31 logged conversations. The Slack alert and the two newest rules haven't been retested yet.",
    ],
    seo: {
      title: "WhatsApp support and ordering agent (Orbact build)",
      description: "An Orbact build: a WhatsApp AI agent that answers questions, takes confirmed orders and hands hard chats to a person.",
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

/** Orbact builds and agents first, concepts after. In Sanity the order field decides. */
export const works: Work[] = [...builds, ...agents, ...concepts];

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
