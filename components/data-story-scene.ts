import * as THREE from "three";
import { morphFromProgress } from "@/lib/story";

/* ──────────────────────────────────────────────────────────────────────────
   "How raw data becomes decisions": one Three.js point cloud that morphs
   through four shapes as the visitor scrolls:
     0 raw cloud → 1 bronze/silver/gold tables → 2 star schema → 3 bar chart.
   Every particle has a position and colour for each shape and the vertex
   shader blends between them, so the CPU only sets a few uniforms a frame.

   Built to stay smooth while scrolling:
   - The canvas is opaque and paints its own background, text shading and
     edge fades, so the browser composites one solid layer here instead of a
     transparent canvas with gradient layers stacked on top of it.
   - Scroll position is followed by a critically damped spring, so mouse-wheel
     steps turn into one continuous movement.
   - Set-up runs in idle time, a slice at a time, and shaders compile
     asynchronously, so loading never freezes the page mid-scroll.
   - If frames run long, resolution and then particle count step down.
   ────────────────────────────────────────────────────────────────────────── */

type Vec3 = [number, number, number];
type Sample = { p: Vec3; c: Vec3; b: number; flow?: boolean };
type Rand = () => number;
type Prim = { weight: number; sample: (rand: Rand) => Sample };

const C = {
  teal: rgb("#2de2c4"),
  cyan: rgb("#47c6ff"),
  amber: rgb("#f6c453"),
  violet: rgb("#a08fff"),
  bronze: rgb("#e0995e"),
  silver: rgb("#d5dbe6"),
  white: rgb("#eef2f8"),
  slate: rgb("#7d869c"),
};

function rgb(hex: string): Vec3 {
  const v = parseInt(hex.slice(1), 16);
  return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
}

function mixColor(a: Vec3, b: Vec3, t: number): Vec3 {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function seeded(seed: number): Rand {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gauss(rand: Rand) {
  const u = Math.max(rand(), 1e-6);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function clamp01(x: number) {
  return Math.min(1, Math.max(0, x));
}

/* ── Shape builders ───────────────────────────────────────────────────── */

/** Points along a segment. `flow` marks a path that data visibly travels along. */
const line = (a: Vec3, b: Vec3, c: Vec3, bright: number, jitter = 0, flow = false): Prim["sample"] => (rand) => {
  const t = rand();
  return {
    p: [
      lerp(a[0], b[0], t) + gauss(rand) * jitter,
      lerp(a[1], b[1], t) + gauss(rand) * jitter,
      lerp(a[2], b[2], t) + gauss(rand) * jitter,
    ],
    c,
    b: bright,
    flow,
  };
};

function rawCloud(): Prim[] {
  const rand = seeded(11);
  const palette = [C.cyan, C.cyan, C.teal, C.violet, C.violet, C.white];
  const prims: Prim[] = [];
  for (let i = 0; i < 7; i++) {
    const r = 3.4 * Math.cbrt(rand());
    const th = rand() * Math.PI * 2;
    const ph = Math.acos(2 * rand() - 1);
    const centre: Vec3 = [r * Math.sin(ph) * Math.cos(th) * 1.3, r * Math.cos(ph) * 0.8, r * Math.sin(ph) * Math.sin(th)];
    const sigma = 0.45 + rand() * 0.6;
    prims.push({
      weight: 0.1,
      sample: (rr) => ({
        p: [centre[0] + gauss(rr) * sigma, centre[1] + gauss(rr) * sigma, centre[2] + gauss(rr) * sigma],
        c: palette[Math.floor(rr() * palette.length)],
        b: 0.55 + rr() * 0.4,
      }),
    });
  }
  prims.push({
    weight: 0.3,
    sample: (rr) => {
      const r = 5.6 * Math.cbrt(rr());
      const th = rr() * Math.PI * 2;
      const ph = Math.acos(2 * rr() - 1);
      return {
        p: [r * Math.sin(ph) * Math.cos(th) * 1.25, r * Math.cos(ph) * 0.75, r * Math.sin(ph) * Math.sin(th)],
        c: palette[Math.floor(rr() * palette.length)],
        b: 0.35 + rr() * 0.35,
      };
    },
  });
  return prims;
}

/** A table drawn as points: outline, header band, row/column lines and cell values. */
function tablePlate(y: number, color: Vec3, jitter: number, weight: number): Prim[] {
  const x0 = -3.9;
  const x1 = 3.9;
  const z0 = -2.3;
  const z1 = 2.3;
  const rows = 8;
  const cols = 6;
  const rowH = (z1 - z0) / rows;
  const colW = (x1 - x0) / cols;
  const header = mixColor(color, C.white, 0.35);
  const j = (rand: Rand) => gauss(rand) * jitter;
  return [
    {
      weight: weight * 0.16,
      sample: (rand) => {
        const edge = Math.floor(rand() * 4);
        const t = rand();
        const p: Vec3 =
          edge === 0 ? [lerp(x0, x1, t), y, z0] : edge === 1 ? [lerp(x0, x1, t), y, z1] : edge === 2 ? [x0, y, lerp(z0, z1, t)] : [x1, y, lerp(z0, z1, t)];
        return { p: [p[0] + j(rand), p[1] + j(rand), p[2] + j(rand)], c: color, b: 0.9 };
      },
    },
    {
      weight: weight * 0.14,
      sample: (rand) => ({
        p: [lerp(x0, x1, rand()) + j(rand), y + j(rand), z0 + rand() * rowH + j(rand)],
        c: header,
        b: 0.95,
      }),
    },
    {
      weight: weight * 0.24,
      sample: (rand) => {
        const r = 1 + Math.floor(rand() * (rows - 1));
        return { p: [lerp(x0, x1, rand()) + j(rand), y + j(rand), z0 + r * rowH + j(rand)], c: color, b: 0.5 };
      },
    },
    {
      weight: weight * 0.12,
      sample: (rand) => {
        const k = 1 + Math.floor(rand() * (cols - 1));
        return { p: [x0 + k * colW + j(rand), y + j(rand), lerp(z0, z1, rand()) + j(rand)], c: color, b: 0.42 };
      },
    },
    {
      weight: weight * 0.34,
      sample: (rand) => {
        const r = 1 + Math.floor(rand() * (rows - 1));
        const k = Math.floor(rand() * cols);
        const fill = 0.25 + 0.55 * ((Math.sin(r * 12.9898 + k * 78.233) + 1) / 2);
        const x = x0 + k * colW + colW * 0.15 + rand() * colW * 0.7 * fill;
        return { p: [x + j(rand), y + j(rand), z0 + (r + 0.5) * rowH + j(rand)], c: mixColor(color, C.white, 0.15), b: 0.75 };
      },
    },
  ];
}

function lakehouseLayers(): Prim[] {
  const prims: Prim[] = [
    ...tablePlate(-2.6, C.bronze, 0.16, 0.31),
    ...tablePlate(0, C.silver, 0.05, 0.31),
    ...tablePlate(2.6, C.amber, 0, 0.31),
  ];
  // Data flowing up through the layers.
  const rand = seeded(5);
  for (let i = 0; i < 6; i++) {
    const x = lerp(-3.2, 3.2, rand());
    const z = lerp(-1.8, 1.8, rand());
    prims.push({ weight: 0.012, sample: line([x, -2.6, z], [x, 2.6, z], C.teal, 0.6, 0.02, true) });
  }
  return prims;
}

/** An ERD-style table card lying flat: header band, outline, field rows and key markers. */
function tableCard(cx: number, cz: number, w: number, d: number, headerColor: Vec3, bodyColor: Vec3, rows: number, weight: number): Prim[] {
  const x0 = cx - w / 2;
  const x1 = cx + w / 2;
  const z0 = cz - d / 2;
  const z1 = cz + d / 2;
  const headerD = d * 0.2;
  const rowD = (d - headerD) / rows;
  return [
    {
      weight: weight * 0.22,
      sample: (rand) => {
        const edge = Math.floor(rand() * 4);
        const t = rand();
        const p: Vec3 = edge === 0 ? [lerp(x0, x1, t), 0, z0] : edge === 1 ? [lerp(x0, x1, t), 0, z1] : edge === 2 ? [x0, 0, lerp(z0, z1, t)] : [x1, 0, lerp(z0, z1, t)];
        return { p, c: bodyColor, b: 0.75 };
      },
    },
    {
      weight: weight * 0.26,
      sample: (rand) => ({ p: [lerp(x0, x1, rand()), 0.02, z0 + rand() * headerD], c: headerColor, b: 1 }),
    },
    {
      weight: weight * 0.14,
      sample: (rand) => {
        const r = 1 + Math.floor(rand() * (rows - 1));
        return { p: [lerp(x0, x1, rand()), 0, z0 + headerD + r * rowD], c: bodyColor, b: 0.3 };
      },
    },
    {
      weight: weight * 0.3,
      sample: (rand) => {
        const r = Math.floor(rand() * rows);
        const len = 0.35 + 0.4 * ((Math.sin(r * 7.13 + cx * 3.1) + 1) / 2);
        const x = x0 + w * 0.22 + rand() * w * 0.68 * len;
        return { p: [x, 0, z0 + headerD + (r + 0.5) * rowD], c: mixColor(bodyColor, C.white, 0.2), b: 0.7 };
      },
    },
    {
      weight: weight * 0.08,
      sample: (rand) => {
        const r = Math.floor(rand() * Math.min(2, rows));
        return {
          p: [x0 + w * 0.1 + gauss(rand) * 0.03, 0.02, z0 + headerD + (r + 0.5) * rowD + gauss(rand) * 0.03],
          c: C.amber,
          b: 1,
        };
      },
    },
  ];
}

function starSchema(): Prim[] {
  const prims: Prim[] = [...tableCard(0, 0, 3, 3.6, C.amber, mixColor(C.amber, C.white, 0.55), 8, 0.3)];
  const dims = [
    { angle: -90, header: C.teal },
    { angle: -18, header: C.cyan },
    { angle: 54, header: C.violet },
    { angle: 126, header: C.teal },
    { angle: 198, header: C.cyan },
  ];
  const R = 4.9;
  dims.forEach((dim) => {
    const a = (dim.angle * Math.PI) / 180;
    const cx = Math.cos(a) * R;
    const cz = Math.sin(a) * R;
    prims.push(...tableCard(cx, cz, 2.1, 2.3, dim.header, mixColor(C.silver, dim.header, 0.25), 5, 0.1));
    const start: Vec3 = [Math.cos(a) * 1.95, 0, Math.sin(a) * 2.05];
    const end: Vec3 = [Math.cos(a) * (R - 1.35), 0, Math.sin(a) * (R - 1.35)];
    prims.push({ weight: 0.04, sample: line(start, end, mixColor(C.slate, dim.header, 0.35), 0.5, 0, true) });
  });
  return prims;
}

function barChart(): Prim[] {
  const prims: Prim[] = [];
  const floor = -2.3;
  const rand = seeded(23);
  // Floor grid
  for (let i = 0; i <= 8; i++) {
    const x = lerp(-4.7, 4.7, i / 8);
    prims.push({ weight: 0.006, sample: line([x, floor, -2.1], [x, floor, 2.1], C.slate, 0.42) });
  }
  for (let i = 0; i <= 4; i++) {
    const z = lerp(-2.1, 2.1, i / 4);
    prims.push({ weight: 0.012, sample: line([-4.7, floor, z], [4.7, floor, z], C.slate, 0.42) });
  }
  // Bars
  const cols = 7;
  const depth = [-1.3, 0, 1.3];
  const s = 0.62;
  const tops: Vec3[] = [];
  for (let i = 0; i < cols; i++) {
    depth.forEach((z, k) => {
      const x = lerp(-3.7, 3.7, i / (cols - 1));
      const h = 0.9 + i * 0.5 + (k === 1 ? 0.45 : 0) + (rand() - 0.5) * 0.6;
      const top = floor + h;
      if (k === 1) tops.push([x, top + 0.45, z]);
      const hn = Math.min(1, h / 4.6);
      const color = hn > 0.72 ? mixColor(C.cyan, C.amber, (hn - 0.72) / 0.28) : mixColor(C.teal, C.cyan, hn / 0.72);
      const xa = x - s / 2;
      const xb = x + s / 2;
      const za = z - s / 2;
      const zb = z + s / 2;
      const w = 0.0085 * (0.5 + h);
      prims.push({
        weight: w * 0.5,
        sample: (rr) => {
          const corner = Math.floor(rr() * 4);
          const cx = corner < 2 ? xa : xb;
          const cz = corner % 2 === 0 ? za : zb;
          return { p: [cx, lerp(floor, top, rr()), cz], c: color, b: 0.72 };
        },
      });
      prims.push({
        weight: w * 0.3,
        sample: (rr) => ({ p: [lerp(xa, xb, rr()), top, lerp(za, zb, rr())], c: mixColor(color, C.white, 0.25), b: 1 }),
      });
      prims.push({
        weight: w * 0.12,
        sample: (rr) => {
          const edge = Math.floor(rr() * 4);
          const t = rr();
          const p: Vec3 = edge === 0 ? [lerp(xa, xb, t), top, za] : edge === 1 ? [lerp(xa, xb, t), top, zb] : edge === 2 ? [xa, top, lerp(za, zb, t)] : [xb, top, lerp(za, zb, t)];
          return { p, c: mixColor(color, C.white, 0.4), b: 1 };
        },
      });
      prims.push({
        weight: w * 0.08,
        sample: (rr) => {
          const face = Math.floor(rr() * 4);
          const t = rr();
          const yy = lerp(floor, top, rr());
          const p: Vec3 = face === 0 ? [lerp(xa, xb, t), yy, za] : face === 1 ? [lerp(xa, xb, t), yy, zb] : face === 2 ? [xa, yy, lerp(za, zb, t)] : [xb, yy, lerp(za, zb, t)];
          return { p, c: color, b: 0.3 };
        },
      });
    });
  }
  // Trend line over the middle row
  for (let i = 0; i < tops.length - 1; i++) {
    prims.push({ weight: 0.012, sample: line(tops[i], tops[i + 1], C.amber, 1, 0, true) });
  }
  return prims;
}

/** Turns a list of weighted primitives into exactly `count` shuffled samples. */
function build(prims: Prim[], count: number, seed: number): Sample[] {
  const rand = seeded(seed);
  const total = prims.reduce((sum, p) => sum + p.weight, 0);
  const counts = prims.map((p) => Math.floor((p.weight / total) * count));
  let remainder = count - counts.reduce((a, b) => a + b, 0);
  for (let i = 0; remainder > 0; i = (i + 1) % counts.length, remainder--) counts[i]++;
  const out: Sample[] = [];
  prims.forEach((p, i) => {
    for (let k = 0; k < counts[i]; k++) out.push(p.sample(rand));
  });
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

/* ── Shaders ──────────────────────────────────────────────────────────── */

/* Shading laid over the scene (0–1): darker behind the copy so it stays
   readable, and fading to the page colour at the top and bottom edges. */
const veilGlsl = /* glsl */ `
  uniform vec2 uViewport;
  uniform float uWide;

  float veil(vec2 px) {
    vec2 uv = clamp(px / uViewport, 0.0, 1.0);
    float side = uv.x < 0.5 ? mix(0.8, 0.1, uv.x * 2.0) : mix(0.1, 0.0, uv.x * 2.0 - 1.0);
    float top = uv.y < 0.5 ? mix(0.9, 0.2, uv.y * 2.0) : mix(0.2, 0.0, uv.y * 2.0 - 1.0);
    float shade = mix(top, side, uWide);
    float edge = max(clamp(1.0 - px.y / 112.0, 0.0, 1.0), clamp(1.0 - (uViewport.y - px.y) / 112.0, 0.0, 1.0));
    return 1.0 - (1.0 - shade) * (1.0 - edge);
  }
`;

const pointsVertex = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform float uPixelRatio;
  uniform float uSize;
  uniform float uMotion;
  uniform float uEnergy;
  uniform vec2 uPointer;
  uniform float uPointerOn;
  attribute vec3 aTable;
  attribute vec3 aStar;
  attribute vec3 aBars;
  attribute vec3 aColRaw;
  attribute vec3 aColTable;
  attribute vec3 aColStar;
  attribute vec3 aColBars;
  attribute vec4 aBright; // brightness in each shape; negative marks a path that data travels along
  attribute vec4 aRand;
  varying vec3 vColor;
  varying float vAlpha;

  ${veilGlsl}

  float ease(float t) {
    return t * t * (3.0 - 2.0 * t);
  }

  // Progress of one hop between shapes. Particles set off in a wave (order 0 first, 1 last).
  float hop(float k, float order) {
    return ease(clamp((uMorph - k - order * 0.42) / 0.58, 0.0, 1.0));
  }

  // Bright packets travelling along a path.
  float packets(float phase) {
    float wave = pow(0.5 + 0.5 * sin(phase), 6.0);
    return mix(1.0, 0.35 + 1.4 * wave, uMotion);
  }

  vec3 turnY(vec3 p, float a) {
    float c = cos(a);
    float s = sin(a);
    return vec3(c * p.x + s * p.z, p.y, c * p.z - s * p.x);
  }

  void main() {
    // Layers build bottom-up, the star schema from the fact table outwards, the chart left to right.
    float jitter = aRand.x * 0.3;
    float t1 = hop(0.0, clamp((aTable.y + 2.8) / 5.6, 0.0, 1.0) * 0.7 + jitter);
    float t2 = hop(1.0, clamp(length(aStar.xz) / 6.2, 0.0, 1.0) * 0.7 + jitter);
    float t3 = hop(2.0, clamp((aBars.x + 4.8) / 9.6, 0.0, 1.0) * 0.7 + jitter);

    // Once a shape has formed, data keeps moving through it.
    float bTable = abs(aBright.y);
    if (aBright.y < 0.0) bTable *= packets(aTable.y * 2.2 - uTime * 2.6);
    float bStar = abs(aBright.z);
    if (aBright.z < 0.0) bStar *= packets(length(aStar.xz) * 3.2 + uTime * 2.4);
    float bBars = abs(aBright.w);
    if (aBright.w < 0.0) bBars *= mix(1.0, 0.6 + 2.2 * pow(0.5 + 0.5 * sin(aBars.x * 0.9 - uTime * 1.8), 14.0), uMotion);

    // Bars grow up from the floor as their particles arrive.
    vec3 bars = vec3(aBars.x, mix(-2.3, aBars.y, smoothstep(0.45, 1.0, t3)), aBars.z);

    vec3 p = mix(mix(mix(position, aTable, t1), aStar, t2), bars, t3);
    vec3 c = mix(mix(mix(aColRaw, aColTable, t1), aColStar, t2), aColBars, t3);
    float b = mix(mix(mix(aBright.x, bTable, t1), bStar, t2), bBars, t3);

    // While travelling, particles swirl round the vertical axis and lift off a little.
    float travel = 4.0 * (t1 * (1.0 - t1) + t2 * (1.0 - t2) + t3 * (1.0 - t3));
    p = turnY(p, travel * (0.35 + aRand.z * 0.55) * uMotion);
    float ph = aRand.y * 6.2831 + uTime * 0.7;
    p += vec3(sin(ph), cos(ph * 1.3), sin(ph * 0.7)) * travel * (0.12 + aRand.z * 0.3);
    p.y += travel * (aRand.w - 0.5) * 0.9;

    // Raw data drifts and structured data only breathes; fast scrolling loosens it briefly.
    float chaos = 1.0 - clamp(uMorph, 0.0, 1.0);
    float drift = (0.035 + 0.3 * chaos + 0.12 * uEnergy) * uMotion;
    p += vec3(
      sin(uTime * 0.6 + aRand.w * 12.0),
      cos(uTime * 0.45 + aRand.y * 9.0),
      sin(uTime * 0.5 + aRand.z * 7.0)
    ) * drift;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float size = uSize * (0.55 + aRand.z * 0.9) * uPixelRatio * (12.0 / -mv.z);

    // A soft light follows the pointer.
    vec2 ndc = gl_Position.xy / gl_Position.w;
    vec2 d = (ndc - uPointer) * vec2(uViewport.x / uViewport.y, 1.0);
    float lit = uPointerOn * exp(-dot(d, d) * 7.0);
    b *= 1.0 + lit * 0.9 + uEnergy * 0.25;
    size *= 1.0 + lit * 0.3;

    gl_PointSize = size;
    vColor = mix(c, vec3(1.0), lit * 0.2);
    vec2 px = vec2((ndc.x * 0.5 + 0.5) * uViewport.x, (0.5 - ndc.y * 0.5) * uViewport.y);
    vAlpha = b * (1.0 - smoothstep(6.0, 60.0, -mv.z)) * (1.0 - veil(px));
  }
`;

const pointsFragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float core = 1.0 - smoothstep(0.08, 0.24, d);
    float halo = 1.0 - smoothstep(0.0, 0.5, d);
    float a = core * 0.85 + halo * halo * 0.3;
    if (a < 0.02) discard;
    gl_FragColor = vec4(vColor, a * vAlpha);
  }
`;

const backgroundVertex = /* glsl */ `
  void main() {
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const backgroundFragment = /* glsl */ `
  uniform float uPixelRatio;
  uniform float uEnergy;
  uniform vec3 uStageColor;
  uniform vec2 uStageCentre;
  uniform float uStageRadius;

  ${veilGlsl}

  const vec3 BG = vec3(0.0196, 0.0235, 0.0431); // the page colour, #05060b

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }

  void main() {
    vec2 px = vec2(gl_FragCoord.x, uViewport.y * uPixelRatio - gl_FragCoord.y) / uPixelRatio;
    // A soft light behind the structure, tinted for each stage. Scrolling turns it up a little.
    float s = clamp(1.0 - length(px - uStageCentre) / uStageRadius, 0.0, 1.0);
    vec3 col = BG + uStageColor * s * s * (0.055 + 0.035 * uEnergy);
    col = mix(col, BG, veil(px));
    // Dithering keeps the soft gradient free of banding.
    col += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
    gl_FragColor = vec4(col, 1.0);
  }
`;

/* ── Scene ────────────────────────────────────────────────────────────── */

const STAGE_VIEW = [
  { rx: 0.12, ry: 0, scale: 1 },
  { rx: 0.36, ry: -0.48, scale: 0.9 },
  { rx: 1.0, ry: 0.32, scale: 0.72 },
  { rx: 0.34, ry: -0.44, scale: 0.86 },
];

/** Colour of the light behind the structure at each stage. */
const STAGE_LIGHT: Vec3[] = [C.cyan, C.amber, C.teal, C.cyan];

function viewAt(morph: number) {
  const k = Math.min(Math.floor(morph), 2);
  const t = morph - k;
  const a = STAGE_VIEW[k];
  const b = STAGE_VIEW[k + 1];
  return { rx: lerp(a.rx, b.rx, t), ry: lerp(a.ry, b.ry, t), scale: lerp(a.scale, b.scale, t) };
}

function stageLightAt(morph: number): Vec3 {
  const k = Math.min(Math.floor(morph), 2);
  return mixColor(STAGE_LIGHT[k], STAGE_LIGHT[k + 1], morph - k);
}

/**
 * Critically damped spring towards `target` (the SmoothDamp approach from
 * Game Programming Gems 4). Stable at any frame rate and never overshoots.
 */
function smoothDamp(current: number, target: number, state: { v: number }, smoothTime: number, dt: number) {
  if (dt <= 0) return current;
  const omega = 2 / smoothTime;
  const x = omega * dt;
  const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const change = current - target;
  const temp = (state.v + omega * change) * dt;
  state.v = (state.v - omega * temp) * decay;
  let next = target + (change + temp) * decay;
  if ((target - current > 0) === (next > target)) {
    next = target;
    state.v = 0;
  }
  return next;
}

/** Resolves on the next idle period (or straight away where idle callbacks don't exist). */
function idle() {
  return new Promise<void>((resolve) => {
    if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(() => resolve(), { timeout: 150 });
    else window.setTimeout(resolve, 0);
  });
}

export type DataStorySceneOptions = {
  /** Scroll progress through the pinned section, 0–1. */
  getProgress: () => number;
  reducedMotion: boolean;
  /** Aborting stops set-up part-way and releases anything already created. */
  signal?: AbortSignal;
};

/**
 * Builds the scene inside `container` and resolves with a cleanup function.
 * Rejects if WebGL is unavailable or would run in software, or if aborted.
 */
export async function createDataStoryScene(
  container: HTMLElement,
  { getProgress, reducedMotion, signal }: DataStorySceneOptions
): Promise<() => void> {
  const checkAbort = () => {
    if (signal && signal.aborted) throw new Error("Data story scene set-up was cancelled.");
  };

  const small = container.clientWidth < 768;
  const count = small ? 5200 : 9000;
  const baseSize = small ? 5.4 : 5;

  // 1. Particle positions for each shape, one shape per idle slice.
  const makers: Array<[() => Prim[], number]> = [
    [rawCloud, 1],
    [lakehouseLayers, 2],
    [starSchema, 3],
    [barChart, 4],
  ];
  const shapes: Sample[][] = [];
  for (let s = 0; s < makers.length; s++) {
    await idle();
    checkAbort();
    shapes.push(build(makers[s][0](), count, makers[s][1]));
  }

  await idle();
  checkAbort();
  const positions = shapes.map(() => new Float32Array(count * 3));
  const colors = shapes.map(() => new Float32Array(count * 3));
  const bright = new Float32Array(count * 4);
  const random = new Float32Array(count * 4);
  const rand = seeded(99);
  for (let i = 0; i < count; i++) {
    for (let s = 0; s < shapes.length; s++) {
      const sample = shapes[s][i];
      positions[s].set(sample.p, i * 3);
      colors[s].set(sample.c, i * 3);
      bright[i * 4 + s] = sample.flow ? -sample.b : sample.b;
    }
    random[i * 4] = rand();
    random[i * 4 + 1] = rand();
    random[i * 4 + 2] = rand();
    random[i * 4 + 3] = rand();
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions[0], 3));
  geometry.setAttribute("aTable", new THREE.BufferAttribute(positions[1], 3));
  geometry.setAttribute("aStar", new THREE.BufferAttribute(positions[2], 3));
  geometry.setAttribute("aBars", new THREE.BufferAttribute(positions[3], 3));
  geometry.setAttribute("aColRaw", new THREE.BufferAttribute(colors[0], 3));
  geometry.setAttribute("aColTable", new THREE.BufferAttribute(colors[1], 3));
  geometry.setAttribute("aColStar", new THREE.BufferAttribute(colors[2], 3));
  geometry.setAttribute("aColBars", new THREE.BufferAttribute(colors[3], 3));
  geometry.setAttribute("aBright", new THREE.BufferAttribute(bright, 4));
  geometry.setAttribute("aRand", new THREE.BufferAttribute(random, 4));

  // Shared by both materials, so one update reaches both.
  const viewport = { value: new THREE.Vector2(1, 1) };
  const wide = { value: 1 };
  const pixelRatio = { value: 1 };
  const time = { value: 0 };
  const energy = { value: 0 };

  const pointsMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uViewport: viewport,
      uWide: wide,
      uPixelRatio: pixelRatio,
      uTime: time,
      uEnergy: energy,
      uMorph: { value: 0 },
      uSize: { value: baseSize },
      uMotion: { value: reducedMotion ? 0 : 1 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uPointerOn: { value: 0 },
    },
    vertexShader: pointsVertex,
    fragmentShader: pointsFragment,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const backgroundGeometry = new THREE.BufferGeometry();
  backgroundGeometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const backgroundMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uViewport: viewport,
      uWide: wide,
      uPixelRatio: pixelRatio,
      uEnergy: energy,
      uStageColor: { value: new THREE.Vector3(...STAGE_LIGHT[0]) },
      uStageCentre: { value: new THREE.Vector2(0, 0) },
      uStageRadius: { value: 400 },
    },
    vertexShader: backgroundVertex,
    fragmentShader: backgroundFragment,
    depthTest: false,
    depthWrite: false,
  });

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 120);
  const background = new THREE.Mesh(backgroundGeometry, backgroundMaterial);
  background.frustumCulled = false;
  background.renderOrder = -1;
  scene.add(background);
  const group = new THREE.Group();
  scene.add(group);
  const points = new THREE.Points(geometry, pointsMaterial);
  points.frustumCulled = false;
  group.add(points);

  const disposeResources = () => {
    geometry.dispose();
    pointsMaterial.dispose();
    backgroundGeometry.dispose();
    backgroundMaterial.dispose();
  };

  // 2. Renderer. Opaque, no depth or stencil buffers, and no software fallback:
  //    a slideshow is worse than the static background shown when this fails.
  await idle();
  if (signal && signal.aborted) {
    disposeResources();
    checkAbort();
  }
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
      failIfMajorPerformanceCaveat: true,
    });
  } catch (error) {
    disposeResources();
    throw error;
  }
  renderer.setClearColor(0x05060b, 1);
  const canvas = renderer.domElement;
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.display = "block";

  const releaseRenderer = () => {
    disposeResources();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  };

  // Quality steps, tried in order while frames run long. `slowerThan` is in display frames:
  // step down when the median frame takes that many refresh intervals.
  const maxRatio = Math.min(window.devicePixelRatio || 1, 1.5);
  const levels = [
    { ratio: maxRatio, share: 1, slowerThan: 0 },
    { ratio: Math.min(maxRatio, 1.25), share: 1, slowerThan: 1.3 },
    { ratio: Math.min(maxRatio, 1), share: 1, slowerThan: 1.3 },
    { ratio: Math.min(maxRatio, 1), share: 0.65, slowerThan: 2.1 },
  ].filter((level, i, all) => i === 0 || level.ratio !== all[i - 1].ratio || level.share !== all[i - 1].share);
  let level = 0;

  const resize = () => {
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const aspect = width / height;
    renderer.setPixelRatio(levels[level].ratio);
    renderer.setSize(width, height, false);
    pixelRatio.value = renderer.getPixelRatio();
    viewport.value.set(width, height);
    wide.value = width >= 1024 ? 1 : 0;
    camera.aspect = aspect;
    const landscape = aspect >= 1.1;
    const distance = landscape ? Math.max(15, 13.5 / (0.728 * aspect)) : Math.max(15, 10.5 / (0.728 * aspect));
    camera.position.set(0, 0, distance);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    const visibleH = 2 * distance * Math.tan((camera.fov * Math.PI) / 360);
    const visibleW = visibleH * aspect;
    if (landscape) group.position.set(visibleW * 0.17, -0.2, 0);
    else group.position.set(0, -visibleH * 0.27, 0);
    // Keep particles the same on-screen size when the camera has to pull back (portrait screens).
    pointsMaterial.uniforms.uSize.value = baseSize * Math.max(1, distance / 15) * (landscape ? 1 : 0.8);
    backgroundMaterial.uniforms.uStageCentre.value.set(
      width * (0.5 + group.position.x / visibleW),
      height * (0.5 - group.position.y / visibleH)
    );
    backgroundMaterial.uniforms.uStageRadius.value = Math.min(width, height) * (landscape ? 0.62 : 0.5);
  };
  resize();

  // 3. Compile shaders without blocking (where the browser supports it).
  try {
    await renderer.compileAsync(scene, camera);
    checkAbort();
  } catch (error) {
    releaseRenderer();
    throw error;
  }
  container.appendChild(canvas);

  /* ── Per-frame state ── */
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  let clientX = -1;
  let clientY = -1;
  let tiltX = 0;
  let tiltY = 0;
  let pointerX = 0;
  let pointerY = 0;
  let pointerInside = 0;
  const onPointer = (event: PointerEvent) => {
    clientX = event.clientX;
    clientY = event.clientY;
  };
  const onPointerLeave = () => {
    clientX = -1;
    clientY = -1;
  };
  window.addEventListener("pointermove", onPointer, { passive: true });
  document.documentElement.addEventListener("pointerleave", onPointerLeave);

  const velocity = { v: 0 };
  let progress = clamp01(getProgress());
  let last = performance.now();
  let frame = 0;
  let running = false;
  let visible = false;
  let warmup = 0;
  const frameTimes: number[] = [];
  let refreshMs = 1000 / 60; // assume 60 Hz until faster frames show the display is quicker

  const render = (now: number) => {
    const ms = now - last;
    last = now;
    const dt = Math.min(0.1, Math.max(0, ms / 1000));
    if (!reducedMotion) time.value += dt;

    const target = clamp01(getProgress());
    if (reducedMotion) progress = target;
    else progress = smoothDamp(progress, target, velocity, 0.3, dt);
    const morph = morphFromProgress(progress);

    const wantEnergy = reducedMotion ? 0 : Math.min(1, Math.abs(velocity.v) * 0.9);
    energy.value += (wantEnergy - energy.value) * (1 - Math.exp(-dt * (wantEnergy > energy.value ? 6 : 1.6)));

    const rect = container.getBoundingClientRect();
    const inside = finePointer && clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom;
    const follow = 1 - Math.exp(-dt * 6);
    if (inside) {
      pointerX += ((clientX - rect.left) - pointerX) * (pointerInside > 0.01 ? follow : 1);
      pointerY += ((clientY - rect.top) - pointerY) * (pointerInside > 0.01 ? follow : 1);
    }
    pointerInside += ((inside && !reducedMotion ? 1 : 0) - pointerInside) * (1 - Math.exp(-dt * 4));

    const towardsX = clientX >= 0 ? (clientX / window.innerWidth) * 2 - 1 : 0;
    const towardsY = clientY >= 0 ? (clientY / window.innerHeight) * 2 - 1 : 0;
    tiltX += (towardsX - tiltX) * (1 - Math.exp(-dt * 3));
    tiltY += (towardsY - tiltY) * (1 - Math.exp(-dt * 3));

    const view = viewAt(morph);
    group.rotation.x = view.rx + tiltY * 0.1;
    group.rotation.y = view.ry + tiltX * 0.16 + (reducedMotion ? 0 : Math.sin(time.value * 0.16) * 0.12);
    group.scale.setScalar(view.scale);

    const u = pointsMaterial.uniforms;
    u.uMorph.value = morph;
    u.uPointerOn.value = pointerInside;
    u.uPointer.value.set((pointerX / Math.max(1, rect.width)) * 2 - 1, 1 - (pointerY / Math.max(1, rect.height)) * 2);
    backgroundMaterial.uniforms.uStageColor.value.set(...stageLightAt(morph));

    renderer.render(scene, camera);
    return ms;
  };

  // Steps quality down when the median frame of a window runs long for this display.
  const watch = (ms: number) => {
    if (warmup > 0) {
      warmup--;
      return;
    }
    if (ms > 250) return; // a pause (tab switch, debugger), not a slow frame
    frameTimes.push(ms);
    if (frameTimes.length < 48) return;
    frameTimes.sort((a, b) => a - b);
    refreshMs = Math.min(refreshMs, Math.max(4, frameTimes[4]));
    const median = frameTimes[24];
    frameTimes.length = 0;
    const next = levels[level + 1];
    if (next && median > next.slowerThan * refreshMs) {
      level++;
      resize();
      geometry.setDrawRange(0, Math.round(count * levels[level].share));
      warmup = 30;
    }
  };

  const loop = (now: number) => {
    watch(render(now));
    frame = requestAnimationFrame(loop);
  };
  const start = () => {
    if (running) return;
    running = true;
    // Pick up wherever the page is now rather than animating from a stale position.
    progress = clamp01(getProgress());
    velocity.v = 0;
    last = performance.now();
    warmup = 20;
    frame = requestAnimationFrame(loop);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(frame);
  };

  const resizeObserver = new ResizeObserver(() => {
    resize();
    if (!running) render(performance.now());
  });
  resizeObserver.observe(container);

  const intersection = new IntersectionObserver(
    (entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible && !document.hidden) start();
      else stop();
    },
    { threshold: 0 }
  );
  intersection.observe(container);

  const onVisibility = () => {
    if (document.hidden) stop();
    else if (visible) start();
  };
  document.addEventListener("visibilitychange", onVisibility);

  render(performance.now());

  return () => {
    stop();
    resizeObserver.disconnect();
    intersection.disconnect();
    window.removeEventListener("pointermove", onPointer);
    document.documentElement.removeEventListener("pointerleave", onPointerLeave);
    document.removeEventListener("visibilitychange", onVisibility);
    releaseRenderer();
  };
}
