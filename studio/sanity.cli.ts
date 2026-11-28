import { defineCliConfig } from "sanity/cli";

// Locally, reuse the site's Vercel-managed ../.env.local (SANITY_STUDIO_PROJECT_ID / SANITY_STUDIO_DATASET).
// Already-set shell variables win, so CI and hosted builds just export them.
try {
  process.loadEnvFile("../.env.local");
} catch {
  // no local env file: rely on the shell
}

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID,
    dataset: process.env.SANITY_STUDIO_DATASET || "production",
  },
  // Hosted at https://orbact.sanity.studio (taken over from V1's project on 2026-11-28).
  studioHost: "orbact",
  deployment: { appId: "kw6z4rpzyo8o3q3o57nd3lyy" },
});
