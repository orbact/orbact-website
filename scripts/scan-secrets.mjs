// Proves no secret reaches the client bundle.
// 1) Every server-only env value we know about (from local env files and the process env) must not appear in .next/static.
// 2) Common secret shapes must not appear in .next/static either.
// Prints only file paths and variable NAMES, never values. Exits 1 on any finding.
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const staticDir = join(root, ".next", "static");
if (!existsSync(staticDir)) {
  console.error("scan-secrets: .next/static not found. Run `npm run build` first.");
  process.exit(1);
}

const envFiles = [".env.local", ".env.tools.local", ".env.production.local", ".env.development.local"];
const secrets = new Map(); // name -> value
const isPublic = (name) => name.startsWith("NEXT_PUBLIC_");
const addSecret = (name, value) => {
  if (!value || isPublic(name)) return;
  const v = value.replace(/^["']|["']$/g, "");
  if (v.length >= 12) secrets.set(name, v); // short values (ports, flags) are not secrets
};
for (const file of envFiles) {
  const p = join(root, file);
  if (!existsSync(p)) continue;
  for (const line of readFileSync(p, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) addSecret(m[1], m[2]);
  }
}
for (const [k, v] of Object.entries(process.env)) {
  if (/(KEY|SECRET|TOKEN|PASSWORD|SALT)/.test(k)) addSecret(k, v ?? "");
}

const patterns = [
  ["private key block", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["Google API key", /AIza[0-9A-Za-z_-]{35}/],
  ["Supabase secret key", /sb_secret_[0-9A-Za-z_-]{20,}/],
  ["service_role JWT", /eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]*c2VydmljZV9yb2xl[A-Za-z0-9_-]*\.[A-Za-z0-9_-]+/],
  ["Anthropic key", /sk-ant-[A-Za-z0-9_-]{20,}/],
  ["OpenAI-style key", /sk-(?:proj-)?[A-Za-z0-9]{32,}/],
  ["GitHub token", /gh[pousr]_[A-Za-z0-9]{36,}/],
];

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const findings = [];
for (const file of walk(staticDir)) {
  if (!/\.(js|mjs|css|html|json|txt|map)$/.test(file)) continue;
  const text = readFileSync(file, "utf8");
  for (const [name, value] of secrets) {
    if (text.includes(value)) findings.push(`${file.slice(root.length + 1)}: value of ${name}`);
  }
  for (const [label, re] of patterns) {
    if (re.test(text)) findings.push(`${file.slice(root.length + 1)}: ${label} pattern`);
  }
}

console.log(`scan-secrets: checked ${secrets.size} known secret values and ${patterns.length} patterns in .next/static`);
if (findings.length) {
  console.error(`scan-secrets: ${findings.length} finding(s):\n- ${findings.join("\n- ")}`);
  process.exit(1);
}
console.log("scan-secrets: no secrets found in client output");
