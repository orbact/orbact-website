// Applies supabase/migrations to POSTGRES_URL_NON_POOLING. Prints only success or failure (plus an error code),
// never the URL, host or CLI output, which can echo connection details.
//   node --env-file=.env.local scripts/db-push.mjs            # apply
//   node --env-file=.env.local scripts/db-push.mjs --dry-run  # list pending migrations only
// Supabase CLI pinned to major 3: v4 drops --db-url, and --remote=<url> is the v3 form.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";

const dryRun = process.argv.includes("--dry-run");
const raw = process.env.POSTGRES_URL_NON_POOLING;
if (!raw) {
  console.error("db:push failed: POSTGRES_URL_NON_POOLING is not set");
  process.exit(1);
}

// Keep only sslmode: pgx forwards unknown query params (e.g. Vercel's `supa=`) to the server, which rejects them.
const url = new URL(raw);
const sslmode = url.searchParams.get("sslmode") ?? "require";
url.search = "";
url.searchParams.set("sslmode", sslmode);

// Run npx through node itself: spawning npx.cmd on Windows needs a shell, which would re-parse the password.
const bin = dirname(process.execPath);
const npxCli = [join(bin, "node_modules/npm/bin/npx-cli.js"), join(bin, "../lib/node_modules/npm/bin/npx-cli.js")].find(existsSync);
if (!npxCli) {
  console.error("db:push failed: npx not found next to node");
  process.exit(1);
}

const args = [npxCli, "--yes", "supabase@3", "db", "push", "--yes", `--remote=${url}`, ...(dryRun ? ["--dry-run"] : [])];
const child = spawn(process.execPath, args, { stdio: ["ignore", "pipe", "pipe"] });
let out = "";
child.stdout.on("data", (d) => (out += d));
child.stderr.on("data", (d) => (out += d));
child.on("close", (code) => {
  if (code === 0) {
    const pending = [...new Set(out.match(/\d{14}_[\w-]+\.sql/g) ?? [])];
    console.log(dryRun ? `db:push dry run ok: ${pending.length ? pending.join(", ") : "nothing to apply"}` : "db:push ok");
    return;
  }
  const errorCode = /"code":"(\w+)"/.exec(out)?.[1] ?? "unknown";
  console.error(`db:push failed (exit ${code}, ${errorCode})`);
  process.exit(code ?? 1);
});
