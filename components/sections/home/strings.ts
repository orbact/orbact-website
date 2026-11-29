/**
 * Home-only UI strings: labels for the synthetic illustrations and small controls, not marketing copy
 * (that comes from the CMS). shortcut: kept beside the sections because lib/i18n is owned elsewhere;
 * fold into lib/i18n/en.ts when the dictionary is next edited.
 */
export const homeUi = {
  scroll: "Scroll",
  illustrative: "Illustrative",
  pillsLabel: "Services and capabilities",
  consoleHint: "Illustrative run, not a live system. Steer the robot arm and click to grip, click any node to replay from it, or press play on a step.",
  consoleHintTouch: "Illustrative run, not a live system. Tap the stage to move the arm and grip, swipe it to switch service, or tap a step to replay it.",
  explore: (name: string) => `Explore ${name}`,
  agentRun: {
    title: "Agent run",
    label:
      "Illustrative agent run: a new enquiry is read, matched in the CRM, answered from the knowledge base, and the drafted reply waits for a person to approve it.",
    rows: [
      { tool: "inbox.read", result: "New enquiry received" },
      { tool: "crm.lookup", result: "Contact matched" },
      { tool: "kb.search", result: "3 relevant answers" },
      { tool: "reply.draft", result: "Reply drafted" },
    ],
    awaiting: "Awaiting approval",
    chip: "Human review",
    approve: "Approve",
    done: { tool: "reply.send", result: "Sent after your approval" },
    replay: "Run again",
    announce: "Reply approved and sent.",
  },
  flow: {
    label:
      "Illustrative workflow: orders update inventory, a person reviews exceptions, and a report is sent automatically.",
    nodes: ["Orders", "Inventory", "Review", "Report"],
    steps: [
      "New orders arrive from the shop.",
      "Stock is checked and reserved.",
      "Exceptions wait for a person to review.",
      "A summary report goes to the team.",
    ],
  },
  scan: {
    scan: "Scan",
    button: "Scan the arm for detections",
    idle: "Point or tap to scan",
    tracking: (label: string) => `Tracking ${label}`,
  },
  sensor: {
    label: "Illustrative sensor view: detection boxes around the robot's camera and gripper, with confidence scores.",
    boxes: ["camera 0.94", "gripper 0.97"],
    stageLabel:
      "Illustrative sensor overlay on a collaborative robot arm: the gripper and wrist are detected, and the human override is armed.",
    stageBoxes: ["gripper · open", "wrist joint"],
    title: "Sensor view",
    readout: [
      ["Mode", "Simulation-tested"],
      ["Stop", "Safe stop ready"],
    ],
    override: "Human override: armed",
  },
  process: {
    checkpoint: "Human checkpoint",
    phaseOf: (i: number, n: number) => `Phase ${i} of ${n}`,
    listLabel: "Engineering phases",
  },
  // The statement deck's code card (decorative).
  deckCode: [
    ["cmd", "plan A-14"],
    ["out", "✓ 3 steps"],
    ["cmd", "arm.pick"],
    ["out", "✓ grip 18 N"],
    ["cmd", "approve"],
    ["out", "… a person"],
  ],
  works: {
    all: "View all work",
    service: "Service",
    industry: "Industry",
    deliverables: "Deliverables",
    swipe: "Swipe for more",
  },
  cta: { ask: "Ask the assistant", askTitle: "Questions first? Talk it through." },
} as const;
