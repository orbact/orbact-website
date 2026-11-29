// The Orbact Console's three illustrative runs (demo material, labelled as such under the console). Each step is one
// beat: a row in the step panel, a command and its output in the terminal, and a scene the stage acts out.
// Numbers here are illustrative, never claims about a delivered system.

export type StepGroup = "Hardware" | "Software" | "AI" | "Human";
export type ModeId = "robotics" | "agents" | "automation";

export type ConsoleStep = {
  group: StepGroup;
  title: string;
  note: string;
  cmd: string;
  out: string;
  /** Dwell at 1x speed, in ms. */
  ms: number;
  /** What the stage shows during this step. */
  scene: string;
  /** The run waits here for a person (the Approve button). */
  approval?: true;
  /** Automation only: what the travelling order row shows at this step. */
  chip?: string;
};

export type Scenario = {
  id: ModeId;
  label: string;
  host: string;
  /** Status line the stage shows once the run is complete. */
  idle: string;
  steps: ConsoleStep[];
};

export const scenarios: Scenario[] = [
  {
    id: "robotics",
    label: "Robotics",
    host: "cell-01",
    idle: "Cell idle, ready for the next order",
    steps: [
      { group: "Software", title: "Order webhook", note: "Order A-14 arrives from the store", cmd: "orbact run cell-01 --order A-14", out: "order A-14 received · target bin 3", ms: 1500, scene: "order" },
      { group: "Hardware", title: "Camera and light", note: "Calibrated before every pick", cmd: "hw.camera.calibrate()", out: "exposure locked · 2.1 ms", ms: 1400, scene: "calibrate" },
      { group: "AI", title: "Vision model", note: "Finds the part on the belt", cmd: 'vision.detect("belt")', out: "part A-14 found · confidence 0.97", ms: 1700, scene: "scan" },
      { group: "Software", title: "ROS 2 motion plan", note: "A collision-free path to bin 3", cmd: "ros2 plan pick A-14 --to bin-3", out: "path 412 mm · 3 waypoints · clear", ms: 1700, scene: "plan" },
      { group: "Hardware", title: "Servo arm and gripper", note: "Picks with a measured grip", cmd: "arm.pick(A-14)", out: "grip 18 N · part held", ms: 2000, scene: "pick" },
      { group: "Hardware", title: "Place in bin", note: "Releases and clears the cell", cmd: "arm.place(bin=3)", out: "released · cell clear", ms: 2000, scene: "place" },
      { group: "Human", title: "Operator check", note: "A person confirms the placement", cmd: 'await human.approve("placement")', out: "approved by operator", ms: 4200, scene: "approve", approval: true },
      { group: "Software", title: "Close the order", note: "Marked packed, customer notified", cmd: "orders.close(A-14)", out: "packed · customer notified", ms: 1800, scene: "done" },
    ],
  },
  {
    id: "agents",
    label: "Agentic AI",
    host: "agent-sales",
    idle: "Agent idle, watching the inbox",
    steps: [
      { group: "Software", title: "Inbox connector", note: "A new enquiry lands in Gmail", cmd: 'agent.watch("inbox")', out: '1 new · "Quote for 200 units?"', ms: 1500, scene: "in" },
      { group: "AI", title: "Classify intent", note: "Sales enquiry, strong fit", cmd: "llm.classify(message)", out: "intent quote · fit high", ms: 1600, scene: "classify" },
      { group: "Software", title: "CRM lookup", note: "Contact and history matched", cmd: "crm.find(sender)", out: "contact matched · 3 past orders", ms: 1500, scene: "crm" },
      { group: "AI", title: "Knowledge search", note: "Pricing rules and stock levels", cmd: 'kb.search("pricing, 200 units")', out: "3 sources · stock available", ms: 1600, scene: "kb" },
      { group: "AI", title: "Draft the reply", note: "A quote drafted from the sources", cmd: "agent.draft(reply)", out: "draft ready · 142 words · 3 citations", ms: 1900, scene: "draft" },
      { group: "Human", title: "You approve", note: "Nothing is sent without a person", cmd: 'await human.approve("reply")', out: "approved · reply sent", ms: 4200, scene: "approve", approval: true },
      { group: "Software", title: "Update the CRM", note: "Reply logged, follow-up set", cmd: "crm.log(reply, followUp: 3d)", out: "logged · follow-up in 3 days", ms: 1700, scene: "done" },
    ],
  },
  {
    id: "automation",
    label: "AI Automation",
    host: "flow-orders",
    idle: "Workflow idle, waiting for the next row",
    steps: [
      { group: "Software", title: "Trigger", note: "A new row in the order sheet", cmd: 'flow.on("sheets.row")', out: "row 482 · 12 fields", ms: 1400, scene: "trigger", chip: "row 482" },
      { group: "Software", title: "Validate", note: "Required fields and formats", cmd: "flow.validate(row)", out: "12 of 12 fields valid", ms: 1400, scene: "validate", chip: "12 / 12 ✓" },
      { group: "AI", title: "Read the invoice", note: "Totals pulled from the PDF", cmd: "ai.extract(invoice.pdf)", out: "total 1,240.00 · due in 30 days", ms: 1800, scene: "extract", chip: "total 1,240.00" },
      { group: "Software", title: "Sync three systems", note: "ERP, CRM and stock updated", cmd: 'flow.sync(["erp", "crm", "stock"])', out: "3 systems updated", ms: 1700, scene: "sync", chip: "3 systems" },
      { group: "Hardware", title: "Label printer", note: "The shipping label prints", cmd: "hw.printer.print(label)", out: "label 482 printed", ms: 1600, scene: "print", chip: "label 482" },
      { group: "Human", title: "Exceptions to you", note: "Anything unclear waits for review", cmd: "await human.review(exceptions)", out: "0 exceptions · reviewed", ms: 4200, scene: "approve", approval: true },
      { group: "Software", title: "Daily report", note: "A summary goes to the team", cmd: 'report.send("ops")', out: "summary sent · 08:00", ms: 1600, scene: "done" },
    ],
  },
];
