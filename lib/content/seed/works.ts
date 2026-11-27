import type { Work, WorksPage } from "../types";
import { images } from "../media";

/** Concept entries only: no client, no delivery, no numbers. Replace with real projects as they ship. */
export const works: Work[] = [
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

export const worksPage: WorksPage = {
  hero: {
    tag: "Works",
    title: "Selected work",
    lead: "Early concept and sample builds while our client portfolio grows. Each one is labelled, and each shows where a person stays in charge.",
  },
  seo: {
    title: "Works — Orbact",
    description:
      "Concept and sample builds across robotics, AI agents and automation, each showing its human checkpoints.",
  },
};
