import type { Faq } from "../types";

export const faqs: Faq[] = [
  {
    question: "How does an engagement start?",
    answer:
      "With a discovery conversation. We look at your processes, tools, constraints and goals, then agree what should be automated and what should stay human-led. Scope and success criteria are defined before anything is built.",
    placements: ["home", "contact"],
  },
  {
    question: "What does supervised autonomy mean?",
    answer:
      "Our agents and automations act on their own inside clear boundaries. Sensitive decisions, outbound communication, financial actions and major changes wait for a person to approve them. You decide where those checkpoints sit.",
    placements: ["home", "services"],
  },
  {
    question: "Will you use AI for everything?",
    answer:
      "No. Not every problem needs AI. When a rule-based workflow or traditional software does the job more reliably, we use that. AI comes in where understanding language, interpreting images, classifying information or reasoning adds real value.",
    placements: ["home", "services"],
  },
  {
    question: "How do you price projects?",
    answer:
      "Every project is scoped and priced after discovery, based on what it needs to do. Work can take the form of a defined implementation, a fixed-scope prototype or proof of concept, a consulting engagement, or ongoing maintenance.",
    placements: ["home", "contact"],
  },
  {
    question: "Who will work on my project?",
    answer:
      "Orbact is founder-led. The founder leads architecture and delivery on every project and stays your point of contact, supported by internal AI agents for research, development and design. The agents assist; they don't replace engineering judgment.",
    placements: ["home", "contact"],
  },
  {
    question: "Do you work on robotics projects remotely or on-site?",
    answer:
      "Both, depending on the project. Robotics work combines remote engineering with documented hardware builds and simulation, plus on-site or partner-supported deployment where needed. Software projects are delivered fully remotely.",
    placements: ["services", "contact"],
  },
  {
    question: "How do you handle our data and security?",
    answer:
      "We agree up front which data each component may access and give it only the access it needs. Secrets stay out of code, security is part of the testing phase, and sensitive actions stay behind human approval.",
    placements: ["services", "contact"],
  },
  {
    question: "Which tools and platforms do you work with?",
    answer:
      "We're technology-agnostic and choose tools per project. Common ones include n8n and Make.com for automation, LangChain, LangGraph and CrewAI for agents, ROS 2 and OpenCV for robotics and vision, and Python, TypeScript, FastAPI and Next.js for applications. Where we can, we build on the tools you already use.",
    placements: ["services"],
  },
  {
    question: "Do you maintain systems after launch?",
    answer:
      "Yes, where agreed. Every delivery includes documentation and handover guidance, and ongoing monitoring, fixes and improvements are available as a maintenance arrangement.",
    placements: ["services", "contact"],
  },
  {
    question: "Do you work with clients outside the US and Europe?",
    answer:
      "Yes. Orbact works with clients in the United States, Europe and worldwide. Software projects are delivered fully remotely; robotics projects add on-site or partner-supported deployment where needed.",
    placements: ["contact"],
  },
];
