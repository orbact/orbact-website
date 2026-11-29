import type { AboutPage, ContactPage, HomePage, ServicesPage } from "../types";
import { images, videos } from "../media";

const discoveryCall = { label: "Book a discovery call", href: "/contact?type=discovery" };
const startProject = { label: "Start a project", href: "/contact" };

export const homePage: HomePage = {
  hero: {
    pills: ["Robotics", "Agentic AI", "AI Automation", "Computer Vision", "ML/DL", "Engineering", "Circuit Design", "Embedded Systems"],
    title: "Intelligence. Engineered.",
    lead: "Orbact builds robots, AI agents and automation workflows that turn complex processes into simple, connected systems, on screen and in the real world.",
    primaryCta: startProject,
    secondaryCta: { label: "Explore services", href: "/services" },
  },
  statement: {
    quote: "Intelligence should create action, not complexity.",
    body: "Orbact is an AI and robotics engineering company. We build robots, AI agents and automation workflows that help businesses work smarter, in their software and in the physical world. By bringing intelligence and engineering together, Orbact turns complex challenges into systems that simply work.",
  },
  services: {
    tag: "Services",
    title: "One system. Three layers.",
    intro:
      "AI Automation keeps information moving between tools. Agentic AI adds reasoning and decision-making on top of that flow. Robotics carries those decisions into the physical world.",
    foundationNote:
      "Underneath all three: custom AI engineering — APIs, apps, integrations and data systems.",
  },
  process: {
    tag: "How we work",
    title: "One engineering process, six phases.",
    intro:
      "Every engagement follows the same engineering-led process, from understanding the problem to improving the system after launch.",
    rule: "Our rule on AI: not every problem needs it. When a rule-based workflow or traditional software does the job more reliably, we use that.",
  },
  robotics: {
    tag: "Robotics",
    title: "From code to circuits.",
    body: "Orbact designs the software, electronics and intelligence that let machines perceive their surroundings, make decisions and act safely, from early concept through prototype to pilot deployment.",
    points: [
      {
        title: "Simulation first",
        body: "Robot behaviour is tested in simulation before hardware is built, so problems show up on screen, not on the floor.",
      },
      {
        title: "Safety constraints and fail-safes",
        body: "Defined operating limits, safe stops and fail-safe behaviour are designed in from the start.",
      },
      {
        title: "A human in the loop",
        body: "People stay in control where it matters, with clear override and escalation paths.",
      },
    ],
    image: images.roboticsArm,
    video: videos.roboticsLoop,
    cta: { label: "Explore robotics", href: "/services#robotics" },
  },
  works: {
    tag: "Selected work",
    title: "How we'd build it.",
    intro:
      "Early concept and sample builds while our client portfolio grows. Each one marks where a person stays in charge.",
  },
  ecosystem: {
    tag: "Ecosystem",
    title: "Tools we work with.",
    caption: "Tools we work with. Chosen per project.",
    rows: [
      ["ROS 2", "Gazebo", "ESP32", "Arduino", "Raspberry Pi", "OpenCV", "YOLO", "Embedded C/C++", "Python"],
      [
        "LangChain",
        "LangGraph",
        "CrewAI",
        "Hugging Face Transformers",
        "n8n",
        "Make.com",
        "FastAPI",
        "Next.js",
        "React",
        "TypeScript",
        "PostgreSQL",
        "Supabase",
      ],
    ],
  },
  // Company profile §11 (business model), without prices: every project is scoped after discovery.
  models: {
    title: "Three ways to work together.",
    items: [
      {
        title: "Discovery and consulting",
        body: "Workflow analysis, feasibility studies, architecture and implementation planning, before anything is built.",
      },
      {
        title: "Prototype and proof of concept",
        body: "Fixed-scope builds, including robotics prototypes, that validate an idea before full investment.",
      },
      {
        title: "Build and maintain",
        body: "Design, build, testing and deployment of a defined automation, agent or robotics system, then monitoring, support and improvements where agreed.",
      },
    ],
  },
  faq: { tag: "FAQ", title: "Questions, answered." },
  cta: {
    title: "Let's build intelligent things.",
    body: "Tell us about the process, product or machine you have in mind. We start with the problem, not the tool.",
    primary: startProject,
    secondary: discoveryCall,
  },
  seo: {
    title: "Orbact — Robotics, Agentic AI and AI Automation",
    description:
      "Orbact builds robots, AI agents and automation workflows that turn complex processes into simple, connected systems, with people in charge of the decisions that matter.",
  },
};

export const servicesPage: ServicesPage = {
  hero: {
    tag: "Services",
    title: "Intelligence, engineered across software and the physical world.",
    lead: "Three core services designed as one system, on a foundation of custom AI engineering. Start with one layer and add the others as you grow.",
    video: videos.servicesHero,
  },
  connect: {
    tag: "How they connect",
    title: "Start with one layer. Add the others as you grow.",
    body: "AI Automation keeps information moving between tools. Agentic AI adds reasoning and decision-making on top of that flow. Robotics carries those decisions into the physical world. Few providers can deliver that whole chain. Orbact is built to.",
    example: [
      "Automate order and inventory updates.",
      "Add an agent that plans the day's work.",
      "Connect it to a robot or sensor network on the floor.",
    ],
  },
  cta: {
    title: "Not sure which layer fits?",
    body: "Tell us about the problem. We'll say plainly whether it needs AI, a workflow, a robot, or none of them.",
    primary: startProject,
    secondary: discoveryCall,
  },
  seo: {
    title: "Services — Orbact",
    description:
      "Robotics & Intelligent Physical Systems, Agentic AI & AI Agents and AI Automation, built on custom AI engineering.",
  },
};

export const aboutPage: AboutPage = {
  hero: {
    tag: "About",
    title: "An engineering company where software meets circuits.",
    lead: "Our mission is to make intelligent automation practical and reliable, in software and in the physical world.",
    image: images.aboutLab,
  },
  mission:
    "To make intelligent automation practical and reliable, in software and in the physical world, by engineering robots, AI agents and automated systems that help businesses work better.",
  vision:
    "To become a globally recognized engineering company that unites artificial intelligence, automation and robotics, building intelligent systems that improve how organizations and people work.",
  philosophy: {
    quote: "Intelligence should create action, not complexity.",
    body: "The value of AI is in what it gets done: problems solved, decisions improved, friction removed. Whether the system lives in a CRM or on a factory floor, it should work alongside people and make their work easier.",
  },
  model: {
    title: "Founder-led, AI-assisted",
    body: "Orbact runs lean. One founder owns strategy, architecture, quality, security and final delivery, supported by internal AI agents that are developed and tested step by step before they take on more responsibility. That keeps overhead low and keeps a senior engineer directly accountable for every project.",
    founderNote:
      "Orbact was founded by Saad Toor, an Electrical Engineering graduate who works across AI, software and robotics. That mix is the company's edge: digital and physical systems designed together, not stitched together later.",
  },
  agents: [
    { name: "Growth & Prospect Intelligence Agent", role: "Researches potential clients and opportunities.", status: "in-development" },
    { name: "AI Automation Engineering Agent", role: "Supports workflow design, integrations and implementation.", status: "in-development" },
    { name: "Full-Stack Development Agent", role: "Supports application, backend and testing work.", status: "in-development" },
    {
      name: "Robotics & Embedded Engineering Agent",
      role: "Supports robotics software, firmware, simulation, sensor integration and technical research.",
      status: "in-development",
    },
    { name: "UI/UX & Creative Design Agent", role: "Supports interface design, brand assets and visual production.", status: "in-development" },
    { name: "Marketing & Content Agent", role: "Supports content planning, copywriting and campaigns.", status: "in-development" },
    { name: "SEO & Growth Agent", role: "Supports technical SEO, keyword research and site performance.", status: "in-development" },
  ],
  roadmap: [
    {
      stage: 1,
      title: "Establish the three pillars",
      body: "Deliver Robotics, Agentic AI and AI Automation projects for real clients. Build a strong portfolio, reliable delivery and repeatable solutions.",
      current: true,
    },
    {
      stage: 2,
      title: "Advanced systems and products",
      body: "Expand into multi-agent applications, AI-integrated robotic platforms, reusable software components and Orbact-owned tools.",
      current: false,
    },
    {
      stage: 3,
      title: "Physical intelligence at scale",
      body: "Develop Orbact's own robotic products and platforms that combine AI reasoning, vision, embedded computing and control, and take them to market once safety, reliability and demand are proven.",
      current: false,
    },
  ],
  industries: [
    {
      name: "Marketing & creative agencies",
      body: "Client onboarding, lead management, campaign reporting, content workflows and multi-platform communication.",
    },
    {
      name: "Startups & SaaS companies",
      body: "AI features, internal tools, support automation, integrations and operational agents.",
    },
    {
      name: "E-commerce businesses",
      body: "Customer service, order management, product data, reporting and back-office automation.",
    },
    {
      name: "Real estate",
      body: "Lead qualification, inquiry handling, appointment booking, CRM updates and follow-ups.",
    },
    {
      name: "Coaches, consultants & professional services",
      body: "Lead intake, booking, onboarding, document workflows and internal knowledge assistants.",
    },
    {
      name: "Manufacturing, industrial & automotive",
      body: "Vision-based inspection, machine monitoring, robotic cells, embedded control and automation software.",
    },
    {
      name: "Logistics & warehousing",
      body: "Mobile robots, tracking and sorting systems, and AI coordination of physical operations.",
    },
    {
      name: "Hardware startups, labs & education",
      body: "Robotics prototypes, embedded product development, AI integration and research platforms.",
    },
    {
      name: "Technology & engineering companies",
      body: "Custom AI applications, system integrations and specialized technical tools.",
    },
  ],
  principles: [
    {
      title: "Software and hardware under one roof",
      body: "AI, automation, electrical engineering and robotics in one team, so digital and physical systems are designed together, not stitched together later.",
    },
    {
      title: "Engineering first",
      body: "Every solution is treated as a real system, with attention to architecture, integration, testing and reliability.",
    },
    {
      title: "Practical AI",
      body: "Technology is chosen to solve a defined problem, never added for the sake of it.",
    },
    {
      title: "Built around you",
      body: "Systems fit your existing tools, workflows and hardware.",
    },
    {
      title: "Human-controlled intelligence",
      body: "Clear permissions, escalation paths and safety limits, with people in charge of important decisions.",
    },
    {
      title: "Lean and AI-assisted",
      body: "Internal AI agents speed up research, development, design and analysis, so you get senior attention without agency overhead.",
    },
    {
      title: "Built to last",
      body: "Documentation, monitoring and maintainability are part of every delivery.",
    },
  ],
  cta: {
    title: "Start with one layer.",
    body: "Most clients begin with a single process, product or machine. Tell us where you'd like to start.",
    primary: startProject,
    secondary: { label: "Explore services", href: "/services" },
  },
  seo: {
    title: "About — Orbact",
    description:
      "A founder-led, AI-assisted engineering company uniting AI, automation and robotics, with a senior engineer accountable for every project.",
  },
};

export const contactPage: ContactPage = {
  hero: {
    tag: "Contact",
    title: "Let's build intelligent things.",
    lead: "Tell us about the process, product or machine you have in mind. Send a message or request a discovery call.",
  },
  nextSteps: [
    {
      title: "Your enquiry reaches the founder",
      body: "It goes straight to the engineer who would lead the work, not a sales team.",
    },
    {
      title: "A discovery conversation",
      body: "We talk through your processes, tools and goals, and what should stay human-led.",
    },
    {
      title: "A scoped proposal",
      body: "If it's a fit, you get a proposal with the architecture, deliverables and success criteria.",
    },
  ],
  seo: {
    title: "Contact — Orbact",
    description:
      "Start a project or request a discovery call with Orbact: robotics, AI agents and automation, engineered with people in charge.",
  },
};
