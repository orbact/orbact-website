import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { presentationTool } from "sanity/presentation";
import { structureTool } from "sanity/structure";
import { schemaTypes, singletonTypes } from "./schemas";
import { structure } from "./structure";

const projectId = process.env.SANITY_STUDIO_PROJECT_ID;
if (!projectId) throw new Error("Set SANITY_STUDIO_PROJECT_ID (see sanity.cli.ts).");

// Singletons and the two legal pages exist once, with fixed ids: no "create" template, no delete or duplicate.
const fixedTypes = new Set<string>([...singletonTypes, "legalPage"]);

export default defineConfig({
  name: "orbact",
  title: "Orbact",
  projectId,
  dataset: process.env.SANITY_STUDIO_DATASET || "production",
  plugins: [
    structureTool({ structure }),
    presentationTool({
      previewUrl: {
        // The live site; set SANITY_STUDIO_PREVIEW_URL=http://localhost:3000 to preview a local dev server instead.
        origin: process.env.SANITY_STUDIO_PREVIEW_URL || "https://orbact.vercel.app",
        previewMode: { enable: "/api/draft-mode/enable", disable: "/api/draft-mode/disable" },
      },
    }),
    visionTool(),
  ],
  schema: {
    types: schemaTypes,
    templates: (templates) => templates.filter(({ schemaType }) => !fixedTypes.has(schemaType)),
  },
  document: {
    actions: (actions, { schemaType }) =>
      fixedTypes.has(schemaType)
        ? actions.filter(({ action }) => action && ["publish", "discardChanges", "restore"].includes(action))
        : actions,
  },
});
