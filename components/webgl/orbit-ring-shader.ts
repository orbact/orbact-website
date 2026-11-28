/**
 * The hero ring's GLSL, shared by the live canvas (orbit-ring.tsx) and the still capture
 * (scripts/capture-hero-still.mjs imports this file directly through Node's type stripping, so keep it
 * free of imports and non-erasable TypeScript).
 *
 * Geometry is the logo's open ring as a signed-distance torus: an annulus SDF in the screen plane, cut by the
 * logo's two angled edges (gap at ~10:30), with the tube surface and normal solved analytically from the
 * torus SDF. A camera looking down the ring's axis needs no ray-march loop: with tilt capped at 4° the
 * silhouette moves by under a pixel, so tilt is applied to the normals and lights. That keeps it cheap at any
 * DPR and gives exact antialiasing from the 2D distance.
 *
 * Coordinates: `p` is in "frame" units, where the still's frame is 1.6 wide and 1 tall, centred at 0, y up.
 */

export const FRAME_ASPECT = 1.6;
export const STILL_WIDTH = 2400;
export const STILL_HEIGHT = 1500;

/** Light angle (radians) the still is captured at; the live ring starts here so the swap is seamless. */
export const STILL_LIGHT_ANGLE = 0.72;
/** Seconds for one full light orbit around the ring. */
export const ORBIT_SECONDS = 40;

export const VERT = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

export const FRAG = `#version 300 es
precision highp float;

uniform vec2 uOrigin;   // frame centre in device px (gl_FragCoord space)
uniform float uUnit;    // device px per frame-height unit
uniform float uLight;   // light angle, radians
uniform vec2 uTilt;     // radians: x = pitch, y = yaw
uniform float uTime;    // seconds, for the node's breath
out vec4 outColor;

const float RO = 0.42;               // outer radius
const float RI = RO * 0.68;          // inner radius
const float RC = (RO + RI) * 0.5;    // tube centre line
const float TR = (RO - RI) * 0.5;    // tube radius
const float S = RO / 96.0;           // logo units (outer radius 96) -> frame units

// The logo's two cut edges (from RING_PATH), as half-planes whose positive side is the gap.
const vec2 A1 = vec2(-90.77, 31.26) * S;
const vec2 N1 = vec2(0.3906, 0.9205);
const vec2 A2 = vec2(-14.18, 52.93) * S;
const vec2 N2 = vec2(-0.8944, -0.4473);
const vec2 NODE = vec2(-0.7071, 0.7071) * RC;

const vec3 PAPER = vec3(0.945, 0.937, 0.914);
const vec3 ROSE = vec3(0.957, 0.247, 0.369);
const vec3 CORAL = vec3(1.0, 0.541, 0.451);
const vec3 DEEP = vec3(0.70, 0.10, 0.24);
const vec3 MINT = vec3(0.722, 0.918, 0.851);
const vec3 MINT_DEEP = vec3(0.36, 0.66, 0.57);

float hash(vec2 q) { return fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453); }

// Signed distance to the open annulus (the torus seen down its axis), negative inside.
float sdOpenRing(vec2 q) {
  float ring = abs(length(q) - RC) - TR;
  float cut = min(dot(q - A1, N1), dot(q - A2, N2));
  return max(ring, cut);
}

mat3 tiltMat(vec2 t) {
  float cx = cos(t.x), sx = sin(t.x), cy = cos(t.y), sy = sin(t.y);
  mat3 rx = mat3(1.0, 0.0, 0.0, 0.0, cx, sx, 0.0, -sx, cx);
  mat3 ry = mat3(cy, 0.0, -sy, 0.0, 1.0, 0.0, sy, 0.0, cy);
  return ry * rx;
}

void main() {
  vec2 p = (gl_FragCoord.xy - uOrigin) / uUnit;
  float px = 1.0 / uUnit;
  mat3 tilt = tiltMat(uTilt);

  vec3 L = normalize(vec3(cos(uLight), sin(uLight), 0.85));
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 H = normalize(L + V);

  // ── Paper ground with the hero's glows (they fade out before the frame edge so any crop is seamless).
  float r = length(p);
  float dAnn = abs(r - RC) - TR;
  float edgeFade = smoothstep(0.5, 0.40, abs(p.y)) * smoothstep(0.8, 0.62, abs(p.x));
  float inner = mix(0.4, 1.0, smoothstep(RC - TR, RC + TR * 0.5, r));
  vec3 col = PAPER;
  float bloom = exp(-pow(max(dAnn, 0.0) / 0.11, 2.0)) * inner;
  // The bloom leans toward the light, so the glow orbits with it.
  float toward = 0.6 + 0.4 * dot(normalize(p + 1e-5), L.xy);
  col = mix(col, mix(CORAL, ROSE, 0.55), bloom * 0.30 * toward * edgeFade);
  col = mix(col, MINT, exp(-pow(length((p - vec2(0.12, -0.44)) / vec2(0.6, 0.18)), 2.0)) * 0.6 * edgeFade);
  col = mix(col, CORAL, exp(-pow(length((p - vec2(-0.58, -0.28)) / vec2(0.3, 0.24)), 2.0)) * 0.24 * edgeFade);
  // Soft cast shadow away from the light: the ring floats above the paper.
  vec2 sh = p + L.xy * 0.03;
  float shadow = exp(-pow(max(sdOpenRing(sh), 0.0) / 0.035, 2.0));
  col *= 1.0 - shadow * 0.07 * edgeFade;

  // ── Mint node in the gap (a sphere), breathing slowly.
  float rn = TR * (0.42 + 0.03 * sin(uTime * 1.4));
  vec2 dn = p - NODE;
  float nodeD = length(dn) - rn;
  col = mix(col, MINT, exp(-pow(max(nodeD, 0.0) / 0.05, 2.0)) * 0.55 * edgeFade);

  // ── Ring body.
  float d = sdOpenRing(p);
  float cover = smoothstep(px, -px, d);
  if (cover > 0.0) {
    float u = clamp((r - RC) / TR, -1.0, 1.0);
    vec2 radial = p / max(r, 1e-5);
    vec3 N = vec3(radial * u, sqrt(max(1.0 - u * u, 0.0)));
    // Round the cut ends a little so they read as solid caps, not a flat clip.
    float c1 = dot(p - A1, N1), c2 = dot(p - A2, N2);
    vec2 capN = c1 < c2 ? N1 : N2;
    float cap = smoothstep(-TR * 0.9, 0.0, min(c1, c2));
    N = normalize(mix(N, vec3(capN, 0.25), cap * 0.75));
    N = tilt * N;

    float ndl = dot(N, L);
    float wrap = clamp((ndl + 0.42) / 1.42, 0.0, 1.0);
    float ang = atan(p.y, p.x);
    float sweep = 0.5 + 0.5 * cos(ang - uLight);
    vec3 body = mix(ROSE, CORAL, sweep * 0.8);
    vec3 c = mix(DEEP, body, smoothstep(0.0, 1.0, wrap));
    // Subsurface: thin edges facing away from the light glow warm, as light passes through the body.
    float edge = 1.0 - N.z;
    c += CORAL * 0.45 * pow(edge, 1.4) * clamp(0.4 - ndl, 0.0, 1.0);
    // Satin: a soft environment reflection (bright paper above, rose below) plus a small specular.
    vec3 R = reflect(-V, N);
    vec3 env = mix(ROSE * 0.9, vec3(1.0, 0.96, 0.94), smoothstep(-0.4, 0.7, dot(R.xy, L.xy)));
    float fres = 0.04 + 0.96 * pow(edge, 4.0);
    c = mix(c, env, fres * 0.35);
    float nh = max(dot(N, H), 0.0);
    c += vec3(1.0, 0.93, 0.9) * (0.18 * pow(nh, 6.0) + 0.5 * pow(nh, 70.0));
    // Mint rim light from the side opposite the key light.
    float rim = smoothstep(0.3, 0.92, edge) * smoothstep(0.0, 0.75, dot(normalize(N.xy + 1e-5), -L.xy));
    c = mix(c, MINT, clamp(rim * 1.15, 0.0, 0.92));
    col = mix(col, c, cover);
  }

  // Node body on top.
  float nodeCover = smoothstep(px, -px, nodeD);
  if (nodeCover > 0.0) {
    vec2 q = dn / rn;
    vec3 N = tilt * vec3(q, sqrt(max(1.0 - dot(q, q), 0.0)));
    float ndl = dot(N, L);
    vec3 c = mix(MINT_DEEP, MINT, clamp((ndl + 0.5) / 1.5, 0.0, 1.0));
    c += vec3(1.0) * 0.5 * pow(max(dot(N, H), 0.0), 40.0);
    col = mix(col, c, nodeCover);
  }

  // Dither against banding in the soft gradients.
  col += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
  outColor = vec4(col, 1.0);
}
`;
