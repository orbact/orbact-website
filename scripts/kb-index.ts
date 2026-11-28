// Rebuilds the assistant's knowledge index through the running site's /api/revalidate: the same signed path the
// n8n backstop uses, so there is one indexing code path (lib/ai/kb.ts → reindexKnowledge).
// Usage: start the site, then `npm run kb:index` (default http://localhost:3000) or `npm run kb:index -- <baseUrl>`.
import { createHmac } from "node:crypto";

const base = process.argv[2] ?? "http://localhost:3000";
const secret = process.env.AUTOMATION_HMAC_SECRET ?? process.env.N8N_HMAC_SECRET;
if (!secret) {
  console.error("kb-index: AUTOMATION_HMAC_SECRET is not set (.env.local)");
  process.exit(1);
}

// kbDocument is a real CMS type, so this also refreshes the cached knowledge documents before reindexing.
const body = JSON.stringify({ types: ["kbDocument"] });
const t = Date.now();
const signature = `t=${t},v1=${createHmac("sha256", secret).update(`${t}.${body}`).digest("hex")}`;
const res = await fetch(new URL("/api/revalidate", base), {
  method: "POST",
  headers: { "content-type": "application/json", "x-orbact-signature": signature },
  body,
});
console.log(`kb-index: ${res.status} ${await res.text()}`);
console.log("The reindex runs after the response. The automation_logs row 'n8n: … kb <N> chunks' confirms it.");
process.exit(res.ok ? 0 : 1);
