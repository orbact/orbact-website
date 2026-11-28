// Generates the Orbact n8n workflows from one place.
//   node --env-file=.env.local automations/build.mjs           -> writes automations/workflows/*.json (no credentials, no secrets)
//   node --env-file=.env.local automations/build.mjs --push    -> also creates/updates them in the local n8n via its API
// Pattern for queue workflows: Schedule -> claim_jobs(kind) -> render (escaped) -> send -> complete_job(ok|error).
// Retries, exponential backoff and dead-lettering live in Postgres (complete_job), so n8n stays stateless.
import { mkdir, writeFile } from "node:fs/promises";

const env = process.env;
const PUSH = process.argv.includes("--push");
const PG = env.N8N_PG_CREDENTIAL_ID ? { postgres: { id: env.N8N_PG_CREDENTIAL_ID, name: "Orbact Supabase V2 (n8n_worker)" } } : undefined;
const SMTP = env.N8N_SMTP_CREDENTIAL_ID ? { smtp: { id: env.N8N_SMTP_CREDENTIAL_ID, name: env.N8N_SMTP_CREDENTIAL_NAME ?? "Gmail SMTP (orbactco)" } } : undefined;

let uid = 0;
const id = () => `node-${++uid}`;

// Config node: the only values the founder may need to edit in n8n.
const config = (extra = {}) => ({
  id: id(),
  name: "Config",
  type: "n8n-nodes-base.set",
  typeVersion: 3.4,
  position: [220, 300],
  parameters: {
    assignments: {
      assignments: Object.entries({
        SITE_URL: env.N8N_SITE_URL ?? "https://orbact.vercel.app",
        // Gmail SMTP sends as the authenticated account; customer-facing mail replies to the public contact inbox.
        FROM: env.N8N_EMAIL_FROM ?? "Orbact <orbactco@gmail.com>",
        FOUNDER: env.N8N_FOUNDER_EMAIL ?? "orbactco@gmail.com",
        CONTACT: env.N8N_CONTACT_EMAIL ?? "contact.orbact@gmail.com",
        ...extra,
      }).map(([name, value]) => ({ id: id(), name, value, type: "string" })),
    },
    options: {},
  },
});

const schedule = (rule) => ({ id: id(), name: "Schedule", type: "n8n-nodes-base.scheduleTrigger", typeVersion: 1.2, position: [0, 300], parameters: { rule: { interval: [rule] } } });

const pg = (name, query, position, replacement) => ({
  id: id(),
  name,
  type: "n8n-nodes-base.postgres",
  typeVersion: 2.5,
  position,
  parameters: { operation: "executeQuery", query, options: replacement ? { queryReplacement: replacement } : {} },
  ...(PG && { credentials: PG }),
});

const code = (name, js, position) => ({ id: id(), name, type: "n8n-nodes-base.code", typeVersion: 2, position, parameters: { jsCode: js } });

const email = (name, position, { to, subject, html, text, replyTo }) => ({
  id: id(),
  name,
  type: "n8n-nodes-base.emailSend",
  typeVersion: 2.1,
  position,
  onError: "continueErrorOutput",
  parameters: {
    fromEmail: "={{ $('Config').first().json.FROM }}",
    toEmail: to,
    subject,
    emailFormat: "both",
    html,
    text,
    options: { appendAttribution: false, ...(replyTo && { replyTo }) },
  },
  ...(SMTP && { credentials: SMTP }),
});

const ifNode = (name, expr, position) => ({
  id: id(),
  name,
  type: "n8n-nodes-base.if",
  typeVersion: 1,
  position,
  parameters: { conditions: { boolean: [{ value1: expr, value2: true }] } },
});

const conn = (pairs) => {
  // pairs: [from, to, outputIndex?]
  const out = {};
  for (const [from, to, index = 0] of pairs) {
    out[from] ??= { main: [] };
    while (out[from].main.length <= index) out[from].main.push([]);
    out[from].main[index].push({ node: to, type: "main", index: 0 });
  }
  return out;
};

// Shared helpers injected into Code nodes.
const ESC = `const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const wrap = (title, body) => \`<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;color:#111"><p style="font-size:20px;font-weight:700;margin:0 0 16px">\${title}</p>\${body}<p style="color:#6b6a66;font-size:12px;margin-top:32px">Orbact · Intelligence. Engineered.</p></div>\`;
const row = (k, v) => v ? \`<tr><td style="padding:4px 12px 4px 0;color:#6b6a66;vertical-align:top">\${esc(k)}</td><td style="padding:4px 0">\${esc(v).replace(/\\n/g, "<br>")}</td></tr>\` : "";`;

// Queue workflow: claim -> render -> (has data?) -> emails -> complete.
function queueWorkflow({ name, kinds, render, emails }) {
  uid = 0;
  const nodes = [
    schedule({ field: "minutes", minutesInterval: 1 }),
    config(),
    pg("Claim jobs", `select * from public.claim_jobs(10, array[${kinds.map((k) => `'${k}'`).join(",")}])`, [440, 300]),
    code("Render", `${ESC}\nconst cfg = $('Config').first().json;\nreturn $input.all().filter((i) => i.json.job_id).map((i) => {\n  const job = i.json; const e = job.entity || {};\n  // Record deleted since it was queued (e.g. GDPR erasure): finish the job without sending anything.\n  if (!job.entity) return { json: { job_id: job.job_id, skip: true } };\n${render}\n});`, [660, 300]),
    ifNode("Has data", "={{ $json.skip !== true }}", [880, 300]),
  ];
  const pairs = [["Schedule", "Config"], ["Config", "Claim jobs"], ["Claim jobs", "Render"], ["Render", "Has data"]];
  let prev = "Has data";
  let x = 1100;
  for (const [i, e] of emails.entries()) {
    nodes.push(email(e.name, [x, 200], e));
    pairs.push([prev, e.name, 0]);
    pairs.push([e.name, "Complete: failed", 1]);
    prev = e.name;
    x += 220;
    if (i === 0) continue;
  }
  nodes.push(pg("Complete: ok", "select public.complete_job($1::uuid, true) as status", [x, 200], "={{ [$('Render').item.json.job_id] }}"));
  nodes.push(pg("Complete: failed", "select public.complete_job($1::uuid, false, $2) as status", [x, 460], "={{ [$('Render').item.json.job_id, String($json.error?.message ?? $json.error ?? 'send failed').slice(0, 400)] }}"));
  nodes.push(pg("Complete: skipped", "select public.complete_job($1::uuid, true) as status", [1100, 460], "={{ [$json.job_id] }}"));
  pairs.push([prev, "Complete: ok", 0]);
  pairs.push(["Has data", "Complete: skipped", 1]);
  return { name, nodes, connections: conn(pairs), settings: { executionOrder: "v1", saveDataSuccessExecution: "none", saveDataErrorExecution: "none" } };
}

const workflows = [];

// 1. Contact form -> founder notification + auto-reply. (DB status updates happen inside complete_job.)
workflows.push(
  queueWorkflow({
    name: "Orbact · 1 Contact form",
    kinds: ["contact.created"],
    render: `  if (!e.email) return { json: { job_id: job.job_id, skip: true } };
  const notify = wrap("New enquiry" + (e.discovery_call ? " · discovery call requested" : ""), "<table>" + row("Name", e.name) + row("Email", e.email) + row("Company", e.company) + row("Service", e.service) + row("Budget", e.budget) + row("Preferred times", e.preferred_times) + row("Message", e.message) + "</table>");
  const reply = wrap("Thanks, " + esc(e.name.split(" ")[0]) + ".", "<p>We received your message and will reply personally" + (e.discovery_call ? " to arrange your discovery call" : "") + ", usually within two business days.</p><p>— Saad, Orbact</p>");
  return { json: { job_id: job.job_id, to: e.email, name: e.name, notifySubject: "New enquiry: " + e.name + (e.company ? " (" + e.company + ")" : ""), notify, reply, replyText: "Thanks for contacting Orbact. We'll reply personally, usually within two business days." } };`,
    emails: [
      { name: "Notify founder", to: "={{ $('Config').first().json.FOUNDER }}", subject: "={{ $json.notifySubject }}", html: "={{ $json.notify }}", text: "=New enquiry from {{ $json.name }} <{{ $json.to }}>", replyTo: "={{ $json.to }}" },
      { name: "Auto-reply", to: "={{ $('Render').item.json.to }}", subject: "We received your message · Orbact", html: "={{ $('Render').item.json.reply }}", text: "={{ $('Render').item.json.replyText }}", replyTo: "={{ $('Config').first().json.CONTACT }}" },
    ],
  }),
);

// 2. Newsletter double opt-in confirmation.
workflows.push(
  queueWorkflow({
    name: "Orbact · 2 Newsletter double opt-in",
    kinds: ["newsletter.confirm"],
    render: `  const token = job.payload?.token;
  if (!e.email || !token) return { json: { job_id: job.job_id, skip: true } };
  const link = cfg.SITE_URL + "/newsletter/confirm?token=" + encodeURIComponent(token);
  return { json: { job_id: job.job_id, to: e.email, link, html: wrap("Confirm your subscription", "<p>Please confirm you'd like occasional notes from Orbact on practical AI and automation.</p><p><a href=\\"" + esc(link) + "\\" style=\\"display:inline-block;background:#111;color:#faf9f6;padding:12px 20px;border-radius:999px;text-decoration:none\\">Confirm subscription</a></p><p style=\\"color:#6b6a66;font-size:13px\\">This link expires in 48 hours. If you didn't sign up, ignore this email.</p>") } };`,
    emails: [{ name: "Send confirmation", to: "={{ $json.to }}", subject: "Confirm your Orbact subscription", html: "={{ $json.html }}", text: "=Confirm your subscription: {{ $json.link }}" }],
  }),
);

// 3. Chatbot lead / discovery call / handoff -> founder notification.
workflows.push(
  queueWorkflow({
    name: "Orbact · 3 Chatbot lead notification",
    kinds: ["lead.created"],
    render: `  const label = { lead: "Lead", discovery_call: "Discovery call request", handoff: "Human handoff" }[e.kind] || "Lead";
  return { json: { job_id: job.job_id, subject: "Assistant: " + label + (e.name ? " · " + e.name : ""), replyTo: e.email || cfg.FOUNDER, html: wrap(label + " from the website assistant", "<table>" + row("Name", e.name) + row("Email", e.email) + row("Company", e.company) + row("Preferred times", e.preferred_times) + row("Summary", e.summary) + row("Session", e.session_id) + "</table><p style=\\"color:#6b6a66;font-size:13px\\">The assistant told the visitor someone will follow up within two business days.</p>") } };`,
    emails: [{ name: "Notify founder", to: "={{ $('Config').first().json.FOUNDER }}", subject: "={{ $json.subject }}", html: "={{ $json.html }}", text: "={{ $json.subject }}", replyTo: "={{ $json.replyTo }}" }],
  }),
);

// 3b. GDPR data requests -> founder notification + acknowledgement to the requester.
workflows.push(
  queueWorkflow({
    name: "Orbact · 3b Data request",
    kinds: ["data_request.created"],
    render: `  if (!e.email) return { json: { job_id: job.job_id, skip: true } };
  return { json: { job_id: job.job_id, to: e.email, kind: e.kind, notify: wrap("Data " + esc(e.kind) + " request", "<p>Verify the requester replies from this address before acting. To erase, run <code>select public.erase_personal_data('" + esc(String(e.email).replace(/'/g, "''")) + "')</code> as n8n_worker.</p><table>" + row("Email", e.email) + row("Type", e.kind) + row("Received", e.created_at) + "</table>"), ack: wrap("We received your request", "<p>We received your data " + esc(e.kind) + " request. To protect your data, please reply to this email to confirm it was you. We'll complete it within 30 days of confirmation.</p>") } };`,
    emails: [
      { name: "Notify founder", to: "={{ $('Config').first().json.FOUNDER }}", subject: "=GDPR {{ $json.kind }} request", html: "={{ $json.notify }}", text: "=GDPR {{ $json.kind }} request from {{ $json.to }}" },
      { name: "Acknowledge requester", to: "={{ $('Render').item.json.to }}", subject: "Your data request · Orbact", html: "={{ $('Render').item.json.ack }}", text: "We received your data request. Reply to confirm it was you.", replyTo: "={{ $('Config').first().json.CONTACT }}" },
    ],
  }),
);

// 4. CMS publish -> revalidate (fallback for a missed Sanity webhook) + reindex via the same endpoint.
{
  uid = 0;
  const nodes = [
    schedule({ field: "minutes", minutesInterval: 10 }),
    config({ SANITY_PROJECT: env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "z6h6pzdq", HMAC_SECRET: "REPLACE_WITH_N8N_HMAC_SECRET" }),
    code(
      "Since",
      `const s = $getWorkflowStaticData("global");\nconst since = s.lastRun || new Date(Date.now() - 15 * 60 * 1000).toISOString();\ns.pending = new Date().toISOString();\nreturn [{ json: { since } }];`,
      [440, 300],
    ),
    {
      id: id(),
      name: "Changed docs",
      type: "n8n-nodes-base.httpRequest",
      typeVersion: 4.2,
      position: [660, 300],
      parameters: {
        url: "=https://{{ $('Config').first().json.SANITY_PROJECT }}.api.sanity.io/v2026-10-01/data/query/production",
        sendQuery: true,
        queryParameters: { parameters: [{ name: "query", value: 'array::unique(*[_updatedAt > $since && !(_id in path("drafts.**"))]._type)' }, { name: "$since", value: "={{ JSON.stringify($json.since) }}" }] },
        options: {},
      },
    },
    code(
      "Sign",
      `const types = ($json.result || []).filter((t) => !t.startsWith("sanity."));\nconst s = $getWorkflowStaticData("global");\ns.lastRun = s.pending;\nif (!types.length) return [];\nconst body = JSON.stringify({ types });\nconst ts = Date.now();\nreturn [{ json: { body, ts, toSign: ts + "." + body } }];`,
      [880, 300],
    ),
    { id: id(), name: "HMAC", type: "n8n-nodes-base.crypto", typeVersion: 1, position: [1100, 300], parameters: { action: "hmac", type: "SHA256", value: "={{ $json.toSign }}", dataPropertyName: "sig", secret: "={{ $('Config').first().json.HMAC_SECRET }}", encoding: "hex" } },
    {
      id: id(),
      name: "Revalidate site",
      type: "n8n-nodes-base.httpRequest",
      typeVersion: 4.2,
      position: [1320, 300],
      parameters: {
        method: "POST",
        url: "={{ $('Config').first().json.SITE_URL }}/api/revalidate",
        sendHeaders: true,
        headerParameters: { parameters: [{ name: "x-orbact-signature", value: "=t={{ $json.ts }},v1={{ $json.sig }}" }, { name: "content-type", value: "application/json" }] },
        sendBody: true,
        contentType: "raw",
        rawContentType: "application/json",
        body: "={{ $json.body }}",
        options: {},
      },
    },
  ];
  workflows.push({
    name: "Orbact · 4 CMS publish → revalidate (fallback)",
    nodes,
    connections: conn([["Schedule", "Config"], ["Config", "Since"], ["Since", "Changed docs"], ["Changed docs", "Sign"], ["Sign", "HMAC"], ["HMAC", "Revalidate site"]]),
    settings: { executionOrder: "v1", saveDataSuccessExecution: "none", saveDataErrorExecution: "all" },
  });
}

// 5. Weekly lead digest (Mondays 08:00).
{
  uid = 0;
  const nodes = [
    schedule({ field: "weeks", triggerAtDay: [1], triggerAtHour: 8, triggerAtMinute: 0 }),
    config(),
    pg("Digest", "select public.weekly_digest() as d", [440, 300]),
    code(
      "Render",
      `${ESC}\nconst d = $json.d;\nconst leads = (d.leads || []).map((l) => "<li>" + esc(l.name) + (l.company ? " · " + esc(l.company) : "") + " · " + esc(l.service) + (l.call ? " · call" : "") + "</li>").join("");\nconst html = wrap("Your week at Orbact", "<table>" + row("Enquiries", String(d.contacts)) + row("Discovery calls requested", String(d.discovery_calls)) + row("Assistant leads", String(d.chat_leads)) + row("Assistant conversations", String(d.chat_sessions)) + row("New subscribers", String(d.new_subscribers)) + row("Dead-lettered jobs", String(d.dead_letters)) + row("Stuck jobs", String(d.stuck)) + "</table>" + (leads ? "<p style=\\"margin-top:16px;font-weight:700\\">Enquiries</p><ul>" + leads + "</ul>" : ""));\nreturn [{ json: { html, subject: "Orbact weekly: " + d.contacts + " enquiries, " + d.chat_leads + " assistant leads" } }];`,
      [660, 300],
    ),
    { ...email("Send digest", [880, 300], { to: "={{ $('Config').first().json.FOUNDER }}", subject: "={{ $json.subject }}", html: "={{ $json.html }}", text: "={{ $json.subject }}" }), onError: "stopWorkflow" },
  ];
  workflows.push({ name: "Orbact · 5 Weekly lead digest", nodes, connections: conn([["Schedule", "Config"], ["Config", "Digest"], ["Digest", "Render"], ["Render", "Send digest"]]), settings: { executionOrder: "v1" } });
}

// 6. Error alerting: any workflow failure (Error Trigger) + hourly queue health (dead letters, stuck jobs).
{
  uid = 0;
  const nodes = [
    { id: id(), name: "On workflow error", type: "n8n-nodes-base.errorTrigger", typeVersion: 1, position: [0, 200], parameters: {} },
    schedule({ field: "hours", hoursInterval: 1 }),
    config(),
    code("Render error", `${ESC}\nconst e = $('On workflow error').first().json;\nreturn [{ json: { subject: "n8n error: " + (e.workflow?.name || "workflow"), html: wrap("Automation error", "<table>" + row("Workflow", e.workflow?.name) + row("Node", e.execution?.lastNodeExecuted) + row("Error", String(e.execution?.error?.message || "").slice(0, 500)) + row("Execution", e.execution?.url) + "</table>") } }];`, [440, 200]),
    pg("Queue health", "select * from public.queue_health(now() - interval '1 hour')", [440, 420]),
    code("Render health", `${ESC}\nconst rows = $input.all().map((i) => i.json).filter((r) => r.job_id);\nif (!rows.length) return [];\nreturn [{ json: { subject: "Orbact queue: " + rows.length + " job(s) need attention", html: wrap("Queue needs attention", "<table>" + rows.map((r) => row(r.kind + " · " + r.status, "attempts " + r.attempts + (r.last_error ? " · " + r.last_error : ""))).join("") + "</table>") } }];`, [660, 420]),
    { ...email("Alert founder", [880, 300], { to: "={{ $('Config').first().json.FOUNDER }}", subject: "={{ $json.subject }}", html: "={{ $json.html }}", text: "={{ $json.subject }}" }), onError: "stopWorkflow" },
  ];
  workflows.push({
    name: "Orbact · 6 Error alerting",
    nodes,
    connections: conn([["On workflow error", "Config"], ["Schedule", "Config"], ["Config", "Render error"], ["Config", "Queue health"], ["Render error", "Alert founder"], ["Queue health", "Render health"], ["Render health", "Alert founder"]]),
    settings: { executionOrder: "v1" },
  });
}

// Write exports: credentials and secrets stripped.
await mkdir(new URL("./workflows/", import.meta.url), { recursive: true });
for (const wf of workflows) {
  const clean = JSON.parse(JSON.stringify(wf, (k, v) => (k === "credentials" ? undefined : v)));
  const file = wf.name.replace(/^Orbact · /, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  await writeFile(new URL(`./workflows/${file}.json`, import.meta.url), JSON.stringify(clean, null, 2) + "\n");
}
console.log(`wrote ${workflows.length} workflow exports`);

if (PUSH) {
  const api = (path, init = {}) =>
    fetch(`${env.N8N_BASE_URL}/api/v1${path}`, { ...init, headers: { "Content-Type": "application/json", "X-N8N-API-KEY": env.N8N_API_KEY, ...init.headers } }).then(async (r) => ({ status: r.status, body: await r.json().catch(() => ({})) }));
  const existing = (await api("/workflows?limit=100")).body.data ?? [];
  const ids = {};
  for (const wf of workflows) {
    // The HMAC secret is injected only into the local instance, never into the exported files.
    const live = JSON.parse(JSON.stringify(wf).replace("REPLACE_WITH_N8N_HMAC_SECRET", env.N8N_HMAC_SECRET ?? "REPLACE_WITH_N8N_HMAC_SECRET"));
    const found = existing.find((w) => w.name === wf.name);
    const res = found ? await api(`/workflows/${found.id}`, { method: "PUT", body: JSON.stringify(live) }) : await api("/workflows", { method: "POST", body: JSON.stringify(live) });
    ids[wf.name] = res.body.id ?? found?.id;
    console.log(res.status, found ? "updated" : "created", wf.name, res.status >= 300 ? JSON.stringify(res.body).slice(0, 300) : "");
  }
  // Route every workflow's failures to the error-alerting workflow.
  const errorId = ids["Orbact · 6 Error alerting"];
  for (const wf of workflows) {
    if (wf.name === "Orbact · 6 Error alerting" || !ids[wf.name]) continue;
    const live = JSON.parse(JSON.stringify(wf).replace("REPLACE_WITH_N8N_HMAC_SECRET", env.N8N_HMAC_SECRET ?? ""));
    live.settings = { ...live.settings, errorWorkflow: errorId };
    await api(`/workflows/${ids[wf.name]}`, { method: "PUT", body: JSON.stringify(live) });
  }
  console.log("error workflow linked:", errorId);
}
