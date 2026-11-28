import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { RING_PATH } from "@/components/site/logo";

/**
 * Shared Open Graph renderer (1200×630). Any route can add an opengraph-image.tsx that returns
 * renderOgImage({ title, subtitle }). Fonts are static instances of Mona Sans (wdth 112 / wght 620 and
 * wdth 100 / wght 460), renamed because the upstream OFL reserves the name; they are read from disk, never fetched.
 */

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

// Satori cannot read CSS variables, so these mirror the @theme tokens in app/globals.css.
const c = {
  paper: "#faf9f6",
  ink: "#111111",
  graphite: "#5c5c58",
  rose: "#f43f5e",
  coral: "#ff8a73",
  mint: "#b8ead9",
};

let fonts: Promise<{ name: string; data: Buffer; weight: 400 | 600; style: "normal" }[]> | undefined;
function loadFonts() {
  fonts ??= Promise.all([
    readFile(join(process.cwd(), "lib/og/fonts/og-display.ttf")),
    readFile(join(process.cwd(), "lib/og/fonts/og-text.ttf")),
  ]).then(([display, text]) => [
    { name: "Display", data: display, weight: 600, style: "normal" },
    { name: "Text", data: text, weight: 400, style: "normal" },
  ]);
  return fonts;
}

function Ring({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200">
      <path d={RING_PATH} fill={color} />
    </svg>
  );
}

export async function renderOgImage({ title, subtitle }: { title: string; subtitle?: string }) {
  const titleSize = title.length <= 26 ? 92 : title.length <= 44 ? 72 : 56;
  const ring = 760;
  return new ImageResponse(
    (
      <div style={{ position: "relative", display: "flex", width: "100%", height: "100%", background: c.paper, fontFamily: "Text" }}>
        {/* Soft light behind the ring, after --grad-hero. */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            backgroundImage: `radial-gradient(circle at 92% 30%, ${c.rose}40, transparent 45%), radial-gradient(circle at 70% 100%, ${c.mint}80, transparent 40%), radial-gradient(circle at 100% 85%, ${c.coral}33, transparent 35%)`,
          }}
        />
        {/* The open ring bleeds off the right edge; its gap (where the person sits) faces the copy. */}
        <div style={{ position: "absolute", left: 700, top: -65, display: "flex" }}>
          <Ring size={ring} color={c.rose} />
        </div>
        <div
          style={{
            position: "absolute",
            left: 700 + ring * 0.233 - 22,
            top: -65 + ring * 0.233 - 22,
            width: 44,
            height: 44,
            borderRadius: 9999,
            background: c.mint,
            display: "flex",
          }}
        />

        <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 72px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, color: c.ink }}>
            <Ring size={46} color={c.ink} />
            <div style={{ fontFamily: "Display", fontSize: 40, letterSpacing: -1.2 }}>Orbact</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
            <div
              style={{
                fontFamily: "Display",
                fontSize: titleSize,
                lineHeight: 0.98,
                letterSpacing: -titleSize * 0.04,
                color: c.ink,
                maxWidth: 600,
              }}
            >
              {title}
            </div>
            {subtitle && <div style={{ fontSize: 28, color: c.graphite, maxWidth: 600 }}>{subtitle}</div>}
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: await loadFonts() },
  );
}
