import * as THREE from "three";
import { morphFromProgress } from "@/lib/story";

/* ──────────────────────────────────────────────────────────────────────────
   "How raw data becomes decisions": one Three.js point cloud that morphs
   through four shapes as the visitor scrolls:
     0 raw cloud → 1 bronze/silver/gold tables → 2 star schema → 3 bar chart.
   Every particle has a position and colour for each shape; the vertex shader
   blends between them. Loaded lazily, so Three.js never blocks first paint.
   ────────────────────────────────────────────────────────────────────────── */

type Vec3 = [number, number, number];
type Sample = { p: Vec3; c: Vec3; b: number };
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


/* ── Shape builders ───────────────────────────────────────────────────── */

const line = (a: Vec3, b: Vec3, c: Vec3, bright: number, jitter = 0): Prim["sample"] => (rand) => {
  const t = rand();
  return {
    p: [
      lerp(a[0], b[0], t) + gauss(rand) * jitter,
      lerp(a[1], b[1], t) + gauss(rand) * jitter,
      lerp(a[2], b[2], t) + gauss(rand) * jitter,
    ],
    c,
    b: bright,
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
    prims.push({ weight: 0.012, sample: line([x, -2.6, z], [x, 2.6, z], C.teal, 0.6, 0.02) });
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
    prims.push({ weight: 0.04, sample: line(start, end, mixColor(C.slate, dim.header, 0.35), 0.5) });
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
    prims.push({ weight: 0.012, sample: line(tops[i], tops[i + 1], C.amber, 1) });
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

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform float uPixelRatio;
  uniform float uSize;
  uniform float uMotion;
  attribute vec3 aTable;
  attribute vec3 aStar;
  attribute vec3 aBars;
  attribute vec3 aColRaw;
  attribute vec3 aColTable;
  attribute vec3 aColStar;
  attribute vec3 aColBars;
  attribute vec4 aBright;
  attribute vec4 aRand;
  varying vec3 vColor;
  varying float vAlpha;

  float stageT(float m, float k, float delay) {
    float t = clamp((m - k - delay * 0.45) / 0.55, 0.0, 1.0);
    return t * t * (3.0 - 2.0 * t);
  }

  void main() {
    float t1 = stageT(uMorph, 0.0, aRand.x);
    float t2 = stageT(uMorph, 1.0, aRand.x);
    float t3 = stageT(uMorph, 2.0, aRand.x);

    vec3 p = mix(mix(mix(position, aTable, t1), aStar, t2), aBars, t3);
    vec3 c = mix(mix(mix(aColRaw, aColTable, t1), aColStar, t2), aColBars, t3);
    float b = mix(mix(mix(aBright.x, aBright.y, t1), aBright.z, t2), aBright.w, t3);

    // A gentle arc and swirl while travelling between shapes.
    float travel = 4.0 * (t1 * (1.0 - t1) + t2 * (1.0 - t2) + t3 * (1.0 - t3));
    float ph = aRand.y * 6.2831 + uTime * 0.7;
    p += vec3(sin(ph), cos(ph * 1.3), sin(ph * 0.7)) * travel * (0.12 + aRand.z * 0.3);
    p.y += travel * (aRand.w - 0.5) * 0.9;

    // Raw data drifts; structured data only breathes.
    float chaos = 1.0 - clamp(uMorph, 0.0, 1.0);
    float drift = (0.035 + 0.3 * chaos) * uMotion;
    p += vec3(
      sin(uTime * 0.6 + aRand.w * 12.0),
      cos(uTime * 0.45 + aRand.y * 9.0),
      sin(uTime * 0.5 + aRand.z * 7.0)
    ) * drift;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.55 + aRand.z * 0.9) * uPixelRatio * (12.0 / -mv.z);
    vColor = c;
    vAlpha = b * (1.0 - smoothstep(6.0, 60.0, -mv.z));
  }
`;

const fragmentShader = /* glsl */ `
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

/* ── Scene ────────────────────────────────────────────────────────────── */

const STAGE_VIEW = [
  { rx: 0.12, ry: 0, scale: 1 },
  { rx: 0.36, ry: -0.48, scale: 0.9 },
  { rx: 1.0, ry: 0.32, scale: 0.72 },
  { rx: 0.34, ry: -0.44, scale: 0.86 },
];

function viewAt(morph: number) {
  const k = Math.min(Math.floor(morph), 2);
  const t = morph - k;
  const a = STAGE_VIEW[k];
  const b = STAGE_VIEW[k + 1];
  return { rx: lerp(a.rx, b.rx, t), ry: lerp(a.ry, b.ry, t), scale: lerp(a.scale, b.scale, t) };
}

export type DataStorySceneOptions = {
  getProgress: () => number;
  reducedMotion: boolean;
};

/** Mounts the scene into `container`; returns a cleanup function. Throws if WebGL is unavailable. */
export function createDataStoryScene(container: HTMLElement, { getProgress, reducedMotion }: DataStorySceneOptions) {
  const small = container.clientWidth < 768;
  const count = small ? 5200 : 9000;
  const baseSize = small ? 5.4 : 5;

  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75));
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.display = "block";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 120);
  const group = new THREE.Group();
  scene.add(group);

  const shapes = [build(rawCloud(), count, 1), build(lakehouseLayers(), count, 2), build(starSchema(), count, 3), build(barChart(), count, 4)];
  const positions = shapes.map(() => new Float32Array(count * 3));
  const colors = shapes.map(() => new Float32Array(count * 3));
  const bright = new Float32Array(count * 4);
  const random = new Float32Array(count * 4);
  const rand = seeded(99);
  for (let i = 0; i < count; i++) {
    shapes.forEach((shape, s) => {
      const sample = shape[i];
      positions[s].set(sample.p, i * 3);
      colors[s].set(sample.c, i * 3);
      bright[i * 4 + s] = sample.b;
    });
    random.set([rand(), rand(), rand(), rand()], i * 4);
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

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uMorph: { value: 0 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uSize: { value: baseSize },
      uMotion: { value: reducedMotion ? 0 : 1 },
    },
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  group.add(points);

  const resize = () => {
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const aspect = width / height;
    renderer.setSize(width, height, false);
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
    material.uniforms.uSize.value = baseSize * Math.max(1, distance / 15) * (landscape ? 1 : 0.8);
  };
  resize();

  let pointerX = 0;
  let pointerY = 0;
  let targetX = 0;
  let targetY = 0;
  const onPointer = (event: PointerEvent) => {
    targetX = (event.clientX / window.innerWidth) * 2 - 1;
    targetY = (event.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener("pointermove", onPointer, { passive: true });

  let morph = morphFromProgress(getProgress());
  let time = 0;
  let last = performance.now();
  let frame = 0;
  let running = false;
  let visible = false;

  const render = (now: number) => {
    // Real elapsed time (capped) keeps the morph in step with scrolling even on slow devices.
    const elapsed = Math.min(0.25, Math.max(0, (now - last) / 1000));
    const dt = Math.min(0.05, elapsed);
    last = now;
    if (!reducedMotion) time += dt;
    const target = morphFromProgress(getProgress());
    morph += (target - morph) * (reducedMotion ? 1 : 1 - Math.exp(-elapsed * 5));
    pointerX += (targetX - pointerX) * (1 - Math.exp(-elapsed * 3));
    pointerY += (targetY - pointerY) * (1 - Math.exp(-elapsed * 3));
    const view = viewAt(morph);
    group.rotation.x = view.rx + pointerY * 0.1;
    group.rotation.y = view.ry + pointerX * 0.16 + (reducedMotion ? 0 : Math.sin(time * 0.16) * 0.12);
    group.scale.setScalar(view.scale);
    material.uniforms.uMorph.value = morph;
    material.uniforms.uTime.value = time;
    renderer.render(scene, camera);
  };

  const loop = (now: number) => {
    render(now);
    frame = requestAnimationFrame(loop);
  };
  const start = () => {
    if (running) return;
    running = true;
    last = performance.now();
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
    document.removeEventListener("visibilitychange", onVisibility);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}
