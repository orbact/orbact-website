import type { ProcessPhase, Service } from "../types";
import { images } from "../media";

export const services: Service[] = [
  {
    slug: "robotics",
    title: "Robotics & Intelligent Physical Systems",
    shortTitle: "Robotics",
    tagline: "Connecting Digital Intelligence with the Physical World.",
    summary:
      "Robotics software, embedded systems, computer vision and AI-powered robots that sense, decide and act in real environments.",
    intro:
      "Bringing AI out of the screen and into the real world. Orbact designs and builds the software, electronics and intelligence that let machines perceive their surroundings, make decisions and act safely. We work from early concept through prototype to pilot deployment.",
    layer: "physical",
    capabilities: [
      {
        title: "Robotics software development",
        body: "Control logic, motion and navigation, system communication, operator interfaces and application software for robotic platforms, built on ROS 2 where it fits.",
      },
      {
        title: "AI–robotics integration",
        body: "Connecting language models, vision models and agentic reasoning to robotic hardware so robots can understand instructions, plan tasks and respond to what they see.",
      },
      {
        title: "Computer vision & AI perception",
        body: "Object detection, recognition, tracking, visual inspection and scene understanding for robots, cameras and smart devices.",
      },
      {
        title: "Embedded systems & IoT",
        body: "Firmware and electronics for intelligent devices: microcontrollers, sensors, actuators, edge AI modules and connected monitoring systems.",
      },
      {
        title: "Autonomous & semi-autonomous systems",
        body: "Machines that carry out defined operations on their own, with sensing, safety constraints, fail-safes and a human in the loop where it matters.",
      },
      {
        title: "Simulation & rapid prototyping",
        body: "Testing robot behaviour in simulation before hardware is built, then turning concepts into working proof-of-concept systems quickly and affordably.",
      },
      {
        title: "Robotics consulting",
        body: "Feasibility studies, system architecture and technology selection for companies planning their first or next robotics project.",
      },
    ],
    technologies: [
      "ROS 2",
      "Gazebo",
      "ESP32",
      "Arduino",
      "Raspberry Pi",
      "Edge AI hardware",
      "Sensors & actuators",
      "Motor control",
      "Embedded C/C++",
      "Python",
      "OpenCV",
      "YOLO",
    ],
    outcomes: [
      "Can help bring automation and intelligence to physical operations.",
      "Can help validate an idea in simulation and as a prototype before full investment.",
      "Can help make visual inspection more consistent with camera-based checks.",
      "Can help cut preventable errors in repetitive physical tasks.",
    ],
    callout: {
      title: "Safety & simulation-first",
      body: "Robot behaviour is tested in simulation before hardware is built. Every system is designed with defined operating limits, fail-safes and a human in the loop where it matters, and it moves into a real environment only after safety and real-environment testing.",
    },
    image: images.serviceRobotics,
    order: 1,
  },
  {
    slug: "agentic-ai",
    title: "Agentic AI & AI Agents",
    shortTitle: "Agentic AI",
    tagline: "AI That Doesn't Just Answer. It Acts.",
    summary:
      "Specialized agents that reason, use tools and carry out multi-step tasks inside business systems, under clear human oversight.",
    intro:
      "Digital workers that reason, use tools and get tasks done. A chatbot answers questions. An agent takes action. Orbact builds agents that combine language models, business tools, data access and memory to complete multi-step work and hand back results people can use.",
    layer: "reasoning",
    capabilities: [
      {
        title: "Customer support agents",
        body: "Assistants for websites and messaging channels, including WhatsApp, that answer questions, track requests and escalate complex cases to a person.",
      },
      {
        title: "Lead qualification agents",
        body: "Agents that engage prospects, gather details, score fit, update the CRM and book meetings.",
      },
      {
        title: "Voice AI agents",
        body: "Phone-based assistants that handle inbound calls, capture caller details, route requests and schedule appointments.",
      },
      {
        title: "Internal knowledge agents",
        body: "Assistants that find and explain answers from a company's own documents, policies and knowledge bases.",
      },
      {
        title: "Research & intelligence agents",
        body: "Agents for market research, prospect intelligence, competitor analysis and structured decision support.",
      },
      {
        title: "Multi-agent systems",
        body: "Teams of specialist agents that split complex work into research, analysis, writing, review and reporting.",
      },
      {
        title: "Operational AI assistants",
        body: "Company-specific agents for project coordination, document handling, task management and reporting.",
      },
    ],
    technologies: [
      "LLMs",
      "RAG",
      "Embeddings",
      "LangChain",
      "LangGraph",
      "CrewAI",
      "Hugging Face Transformers",
      "Model-provider APIs",
      "Vector databases",
      "Python",
      "TypeScript",
    ],
    outcomes: [
      "Can help speed up response times to customer and prospect enquiries.",
      "Can help extend service hours without leaving people out of important decisions.",
      "Can help keep the CRM consistent by capturing every lead the same way.",
      "Can help teams find answers in their own documents faster.",
    ],
    callout: {
      title: "Supervised autonomy",
      body: "Agents act independently inside clear boundaries. Sensitive decisions, outbound communication, financial actions and major changes stay under human approval. The goal is automation you can trust, not autonomy you have to worry about.",
    },
    image: images.serviceAgents,
    order: 2,
  },
  {
    slug: "ai-automation",
    title: "AI Automation",
    shortTitle: "AI Automation",
    tagline: "Less Manual Work. More Momentum.",
    summary:
      "Connected workflows that remove repetitive work, link fragmented tools and keep operations running consistently.",
    intro:
      "Turning repetitive processes into connected, intelligent workflows. We find the work that eats time without adding value and engineer workflows that handle it automatically, using the apps, databases and platforms a business already has.",
    layer: "flow",
    capabilities: [
      {
        title: "Business workflow automation",
        body: "Data entry, information transfer, document processing, form handling, approvals, notifications and recurring admin.",
      },
      {
        title: "Marketing & social media automation",
        body: "Content ideation, captions, hashtags, graphics, scheduling and publishing across Instagram, Facebook, LinkedIn and X, with human review built in to protect brand quality.",
      },
      {
        title: "Sales & outreach automation",
        body: "Prospect research, lead organization, personalized outreach, follow-up scheduling, CRM sync and pipeline updates.",
      },
      {
        title: "Customer operations automation",
        body: "Inquiries, order tracking, onboarding, service requests, booking confirmations and customer messaging.",
      },
      {
        title: "Reporting & analytics automation",
        body: "Recurring reports, summaries, dashboards and operational insights pulled together from connected data sources.",
      },
    ],
    technologies: [
      "n8n",
      "Make.com",
      "REST APIs",
      "Webhooks",
      "Scheduled & event-driven workflows",
      "PostgreSQL",
      "Supabase",
      "Python",
      "TypeScript",
    ],
    outcomes: [
      "Can help reduce manual data entry and copy-paste work.",
      "Can help connect disconnected tools so information moves on its own.",
      "Can help improve consistency in recurring processes.",
      "Can help cut preventable errors in handoffs between systems.",
    ],
    callout: {
      title: "Human review built in",
      body: "Automations handle the repetitive steps and people approve the ones that matter. Content, outreach and anything customer-facing pass through a review step before they go out.",
    },
    image: images.serviceAutomation,
    order: 3,
  },
  {
    slug: "custom-ai-engineering",
    title: "Custom AI Engineering",
    shortTitle: "Engineering",
    tagline: "The foundation underneath all three.",
    summary:
      "The APIs, applications, integrations and data systems that make each solution dependable in production.",
    intro:
      "When off-the-shelf tools fall short, we build the missing piece: AI-powered web apps, internal tools, document intelligence, knowledge systems, secure APIs and AI features added to existing products, without replacing the whole stack.",
    layer: "foundation",
    capabilities: [
      {
        title: "AI-powered web applications",
        body: "Purpose-built applications that use AI where it adds real value, delivered against agreed scope and acceptance criteria.",
      },
      {
        title: "Internal tools",
        body: "Focused tools for the teams that run the business, built around the workflows they already have.",
      },
      {
        title: "Document intelligence",
        body: "Systems that read, classify and extract information from documents so people stop re-keying it.",
      },
      {
        title: "Knowledge systems",
        body: "Search and retrieval over a company's own content, the foundation for reliable internal assistants.",
      },
      {
        title: "Secure APIs & integrations",
        body: "The connections between tools, data and AI components, designed with clear permissions and tested before launch.",
      },
      {
        title: "AI features for existing products",
        body: "New capabilities added to the product you already run, without replacing the stack underneath it.",
      },
    ],
    technologies: [
      "Python",
      "TypeScript",
      "FastAPI",
      "Next.js",
      "React",
      "PostgreSQL",
      "Supabase",
      "Vector databases",
      "Cloud services",
      "Secure API deployment",
    ],
    outcomes: [
      "Can help add AI features to an existing product without replacing the stack.",
      "Can help turn a working prototype into a dependable production system.",
      "Can help keep systems maintainable with documentation and monitoring from day one.",
    ],
    callout: {
      title: "Built to last",
      body: "Documentation, monitoring and maintainability are part of every delivery, so the system keeps working after the handover.",
    },
    image: images.serviceEngineering,
    order: 4,
  },
];

export const processPhases: ProcessPhase[] = [
  {
    index: 1,
    title: "Discover",
    body: "Understand the business, its processes, tools, constraints and goals. Decide what should be automated and what should stay human-led.",
    deliverables: ["Process and tools review", "What to automate, what stays human-led", "Goals and constraints"],
  },
  {
    index: 2,
    title: "Design",
    body: "Define the architecture: workflows, integrations, AI components, hardware and sensors, data access, approvals, safety and success criteria.",
    deliverables: ["System architecture", "Data access and approval rules", "Success criteria"],
  },
  {
    index: 3,
    title: "Build",
    body: "Develop with the right models, platforms, frameworks and hardware, keeping systems modular and maintainable. Robotics projects move through simulation and prototyping before full builds.",
    deliverables: ["Modular, maintainable build", "Simulation and prototypes for robotics", "Working increments"],
  },
  {
    index: 4,
    title: "Test",
    body: "Validate with realistic scenarios: reliability, edge cases, error handling, security, AI output quality, and for physical systems, safety and real-environment behaviour.",
    deliverables: ["Scenario and edge-case tests", "Security and AI output checks", "Safety validation for physical systems"],
  },
  {
    index: 5,
    title: "Deploy",
    body: "Launch in the client's environment with documentation and handover guidance.",
    deliverables: ["Launch in your environment", "Documentation", "Handover guidance"],
  },
  {
    index: 6,
    title: "Optimize",
    body: "Monitor, fix, improve and adapt as needs change, with ongoing support where agreed.",
    deliverables: ["Monitoring", "Fixes and improvements", "Ongoing support where agreed"],
  },
];
