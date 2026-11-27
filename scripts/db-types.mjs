// Regenerates lib/supabase/types.ts from the live schema (public). Prints only success or failure; the file is
// written only on success. Uses the project ref when SUPABASE_ACCESS_TOKEN is set (no Docker needed), else the DB URL.
//   node --env-file=.env.local scripts/db-types.mjs
import { spawn } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const { SUPABASE_ACCESS_TOKEN, SUPABASE_PROJECT_REF, POSTGRES_URL_NON_POOLING } = process.env;
let target;
if (SUPABASE_ACCESS_TOKEN && SUPABASE_PROJECT_REF) {
  target = SUPABASE_PROJECT_REF;
} else if (POSTGRES_URL_NON_POOLING) {
  const url = new URL(POSTGRES_URL_NON_POOLING);
  const sslmode = url.searchParams.get("sslmode") ?? "require";
  url.search = ""; // pgx forwards unknown params (e.g. `supa=`) to the server
  url.searchParams.set("sslmode", sslmode);
  target = url.toString();
} else {
  console.error("db:types failed: set POSTGRES_URL_NON_POOLING (or SUPABASE_PROJECT_REF + SUPABASE_ACCESS_TOKEN)");
  process.exit(1);
}

const bin = dirname(process.execPath);
const npxCli = [join(bin, "node_modules/npm/bin/npx-cli.js"), join(bin, "../lib/node_modules/npm/bin/npx-cli.js")].find(existsSync);
if (!npxCli) {
  console.error("db:types failed: npx not found next to node");
  process.exit(1);
}

// No shell: the URL carries the password. Supabase CLI pinned to major 3 (see db-push.mjs).
const args = [npxCli, "--yes", "supabase@3", "gen", "types", "--lang=typescript", "--schema=public", `--remote=${target}`];
const child = spawn(process.execPath, args, { stdio: ["ignore", "pipe", "pipe"] });
let stdout = "";
let stderr = "";
child.stdout.on("data", (d) => (stdout += d));
child.stderr.on("data", (d) => (stderr += d));
child.on("close", (code) => {
  if (code === 0 && stdout.includes("export type Database")) {
    writeFileSync(new URL("../lib/supabase/types.ts", import.meta.url), stdout);
    console.log("db:types ok: lib/supabase/types.ts");
    return;
  }
  const errorCode = /"code":"(\w+)"/.exec(stderr)?.[1] ?? "unknown";
  console.error(`db:types failed (exit ${code}, ${errorCode})`);
  process.exit(code || 1);
});
