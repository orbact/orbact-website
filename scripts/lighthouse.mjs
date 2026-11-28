// Lighthouse 13 (default mobile emulation + simulated throttling) on every route, against a running production build.
// Usage: npx next start -p 3100   then   npm run lhci [-- <baseUrl>]
// Writes .lighthouseci/<route>.json (gitignored) and exits 1 when a route misses PLAN.md › M5:
// perf/a11y/bp/seo ≥ 95, LCP ≤ 2.5s, CLS ≤ 0.1, ≤ 170KB gzipped script. TBT stands in for INP in a lab run.
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import * as chromeLauncher from "chrome-launcher";
import lighthouse from "lighthouse";

const base = process.argv[2] ?? "http://localhost:3100";
const routes = ["/", "/services", "/works", "/works/vision-inspection-cell", "/about", "/contact", "/privacy", "/terms"];
const BAR = { score: 95, lcp: 2500, cls: 0.1, scriptKb: 170 };

const chrome = await chromeLauncher.launch({ chromePath: chromium.executablePath(), chromeFlags: ["--headless=new", "--no-sandbox"] });
await mkdir(".lighthouseci", { recursive: true });
const rows = [];
try {
  for (const route of routes) {
    const { lhr } = await lighthouse(new URL(route, base).href, { port: chrome.port, output: "json", logLevel: "error" });
    await writeFile(`.lighthouseci/${route === "/" ? "home" : route.slice(1).replace(/\//g, "_")}.json`, JSON.stringify(lhr));
    // Outside production the site sends noindex on purpose (previews stay out of search), so is-crawlable is skipped
    // unless LH_PRODUCTION=1.
    const skip = process.env.LH_PRODUCTION === "1" ? new Set() : new Set(["is-crawlable"]);
    const score = (k) => {
      const refs = (lhr.categories[k]?.auditRefs ?? []).filter((r) => r.weight > 0 && !skip.has(r.id) && lhr.audits[r.id]?.score !== null);
      const total = refs.reduce((s, r) => s + r.weight, 0);
      return Math.round((refs.reduce((s, r) => s + r.weight * (lhr.audits[r.id]?.score ?? 0), 0) / (total || 1)) * 100);
    };
    const num = (k) => lhr.audits[k]?.numericValue ?? NaN;
    const script = lhr.audits["resource-summary"]?.details?.items?.find((i) => i.resourceType === "script")?.transferSize ?? 0;
    const row = {
      route,
      perf: score("performance"),
      a11y: score("accessibility"),
      bp: score("best-practices"),
      seo: score("seo"),
      lcp: Math.round(num("largest-contentful-paint")),
      cls: Number(num("cumulative-layout-shift").toFixed(3)),
      tbt: Math.round(num("total-blocking-time")),
      scriptKb: Math.round(script / 1024),
    };
    row.fails = [
      ...["perf", "a11y", "bp", "seo"].filter((k) => row[k] < BAR.score).map((k) => `${k} ${row[k]}`),
      ...(row.lcp > BAR.lcp ? [`LCP ${row.lcp}ms`] : []),
      ...(row.cls > BAR.cls ? [`CLS ${row.cls}`] : []),
      ...(row.scriptKb > BAR.scriptKb ? [`JS ${row.scriptKb}KB`] : []),
    ];
    rows.push(row);
    console.log(
      `${row.fails.length ? "FAIL" : "pass"}  ${route.padEnd(30)} perf ${row.perf}  a11y ${row.a11y}  bp ${row.bp}  seo ${row.seo}  LCP ${row.lcp}ms  CLS ${row.cls}  TBT ${row.tbt}ms  JS ${row.scriptKb}KB${row.fails.length ? `  (${row.fails.join(", ")})` : ""}`,
    );
  }
} finally {
  await chrome.kill();
}
process.exit(rows.every((r) => !r.fails.length) ? 0 : 1);
