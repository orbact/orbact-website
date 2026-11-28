// Renders the hero ring shader once at 2400x1500 in headless Chromium and encodes the static still
// (public/images/hero-ring.avif + hero-ring.jpg) with Pillow. The still is what mobile, low-power,
// reduced-motion and Save-Data visitors see, and what the live canvas fades in over.
// Usage: node scripts/capture-hero-still.mjs   (needs Playwright's Chromium and Python 3 with Pillow + AVIF)
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright";
import { FRAG, STILL_HEIGHT, STILL_LIGHT_ANGLE, STILL_WIDTH, VERT } from "../components/webgl/orbit-ring-shader.ts";

const out = join(import.meta.dirname, "..", "public", "images");
const tmp = mkdtempSync(join(tmpdir(), "hero-still-"));
const png = join(tmp, "hero-ring.png");

const html = `<!doctype html><html><body style="margin:0;background:#000">
<canvas id="c" width="${STILL_WIDTH}" height="${STILL_HEIGHT}"></canvas>
<script>
const gl = document.getElementById("c").getContext("webgl2", { preserveDrawingBuffer: true, antialias: false });
if (!gl) throw new Error("WebGL2 unavailable");
const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
const prog = gl.createProgram();
gl.attachShader(prog, sh(gl.VERTEX_SHADER, ${JSON.stringify(VERT)}));
gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, ${JSON.stringify(FRAG)}));
gl.linkProgram(prog);
if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
gl.useProgram(prog);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
const loc = gl.getAttribLocation(prog, "aPos");
gl.enableVertexAttribArray(loc);
gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
const u = (n) => gl.getUniformLocation(prog, n);
gl.viewport(0, 0, ${STILL_WIDTH}, ${STILL_HEIGHT});
gl.uniform2f(u("uOrigin"), ${STILL_WIDTH / 2}, ${STILL_HEIGHT / 2});
gl.uniform1f(u("uUnit"), ${STILL_HEIGHT});
gl.uniform1f(u("uLight"), ${STILL_LIGHT_ANGLE});
gl.uniform2f(u("uTilt"), 0, 0);
gl.uniform1f(u("uTime"), 0);
gl.drawArrays(gl.TRIANGLES, 0, 3);
document.body.dataset.done = "1";
</script></body></html>`;

const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
try {
  const page = await browser.newPage({ viewport: { width: STILL_WIDTH, height: STILL_HEIGHT }, deviceScaleFactor: 1 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setContent(html);
  await page.waitForFunction(() => document.body.dataset.done === "1", null, { timeout: 30_000 }).catch(() => {});
  if (errors.length) throw new Error(errors.join("\n"));
  await page.locator("#c").screenshot({ path: png });
} finally {
  await browser.close();
}

// Pillow: AVIF for modern browsers and as next/image's source quality reference, JPEG as the universal source.
execFileSync(
  "python",
  [
    "-c",
    `import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert("RGB")
im.save(sys.argv[2] + "/hero-ring.avif", quality=72, speed=4)
im.save(sys.argv[2] + "/hero-ring.jpg", quality=86, optimize=True, progressive=True, subsampling=0)
`,
    png,
    out,
  ],
  { stdio: "inherit" },
);
rmSync(tmp, { recursive: true, force: true });
console.log(`hero still written to ${out}/hero-ring.{avif,jpg}`);
