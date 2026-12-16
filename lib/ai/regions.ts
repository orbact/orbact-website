// EU + EEA (IS, LI, NO), UK and Switzerland: Gemini's terms allow only paid keys for users there.
export const FREE_TIER_BLOCKED = new Set(
  "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH".split(" "),
);

/**
 * False where the assistant is barred by region: a free-tier key and a visitor in a blocked country.
 * A missing key keeps the launcher: the panel then says it is offline and offers the contact form.
 */
export function chatAvailableFor(country: string | null, env: { CHAT_FREE_TIER: "true" | "false" }) {
  return !(env.CHAT_FREE_TIER === "true" && FREE_TIER_BLOCKED.has(country ?? ""));
}
