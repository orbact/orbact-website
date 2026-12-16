// Plain lists, kept apart from the schemas so client code can import them without pulling in full Zod.
export const SERVICE_INTERESTS = ["robotics", "agentic-ai", "ai-automation", "custom-ai-engineering", "not-sure"] as const;
export const BUDGET_RANGES = ["undisclosed", "under-5k", "5k-15k", "15k-50k", "50k-plus"] as const;
