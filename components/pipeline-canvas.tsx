"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { useLiveWhileVisible } from "@/lib/hooks";

/* ──────────────────────────────────────────────────────────────────────────
   Animated lineage diagram for the hero: data flows from sources, through
   pipelines and a medallion lakehouse, into a semantic model and out to
   reports. Plain Canvas 2D: no libraries, pauses when off-screen.
   ────────────────────────────────────────────────────────────────────────── */

type Kind = "source" | "ingest" | "bronze" | "silver" | "gold" | "model" | "output";

type NodeDef = {
  id: string;
  label: string;
  sub: string;
  info: string;
  kind: Kind;
  x: number; // centre, 0–1 of width
  y: number; // centre, 0–1 of height
  w: number; // width, 0–1 of width
};

type Point = [number, number];
type Box = { x: number; y: number; w: number; h: number; cx: number; cy: number };
type Curve = { p0: Point; p1: Point; p2: Point; p3: Point; length: number };
type Particle = { edge: number; t: number; color: string; trail: number[] };

const NODES: NodeDef[] = [
  { id: "sql", label: "SQL Server", sub: "OLTP", info: "Operational databases", kind: "source", x: 0.13, y: 0.085, w: 0.21 },
  { id: "api", label: "REST APIs", sub: "SaaS", info: "SaaS and partner feeds", kind: "source", x: 0.375, y: 0.085, w: 0.21 },
  { id: "files", label: "Files", sub: "SharePoint", info: "SharePoint, CSV and Excel", kind: "source", x: 0.625, y: 0.085, w: 0.21 },
  { id: "events", label: "Events", sub: "Streams", info: "Event streams and logs", kind: "source", x: 0.87, y: 0.085, w: 0.21 },
  { id: "ingest", label: "Pipelines", sub: "Data Factory", info: "Orchestrated, incremental ingestion", kind: "ingest", x: 0.5, y: 0.27, w: 0.36 },
  { id: "bronze", label: "Bronze", sub: "raw", info: "Raw data, exactly as landed", kind: "bronze", x: 0.19, y: 0.485, w: 0.25 },
  { id: "silver", label: "Silver", sub: "cleansed", info: "Cleansed, deduplicated, conformed", kind: "silver", x: 0.5, y: 0.485, w: 0.25 },
  { id: "gold", label: "Gold", sub: "curated", info: "Business-ready star schemas", kind: "gold", x: 0.81, y: 0.485, w: 0.25 },
  { id: "model", label: "Semantic model", sub: "DAX · RLS", info: "Measures, security and Direct Lake", kind: "model", x: 0.5, y: 0.695, w: 0.42 },
  { id: "reports", label: "Reports", sub: "Power BI", info: "Interactive Power BI reports", kind: "output", x: 0.19, y: 0.9, w: 0.25 },
  { id: "paginated", label: "Paginated", sub: "SSRS · PBIRS", info: "Pixel-perfect operational reports", kind: "output", x: 0.5, y: 0.9, w: 0.25 },
  { id: "apps", label: "Apps", sub: "Embedded", info: "Embedded analytics and apps", kind: "output", x: 0.81, y: 0.9, w: 0.25 },
];

const EDGES: [string, string][] = [
  ["sql", "ingest"],
  ["api", "ingest"],
  ["files", "ingest"],
  ["events", "ingest"],
  ["ingest", "bronze"],
  ["bronze", "silver"],
  ["silver", "gold"],
  ["gold", "model"],
  ["model", "reports"],
  ["model", "paginated"],
  ["model", "apps"],
];

const COLOR: Record<Kind, string> = {
  source: "#47c6ff",
  ingest: "#2de2c4",
  bronze: "#e0995e",
  silver: "#d5dbe6",
  gold: "#f6c453",
  model: "#a08fff",
  output: "#2de2c4",
};

function rgba(hex: string, alpha: number) {
  const value = parseInt(hex.slice(1), 16);
  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;
  return `rgba(${r},${g},${b},${Math.max(0, Math.min(1, alpha)).toFixed(3)})`;
}

function pointOn(c: Curve, t: number): Point {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const d = 3 * u * t * t;
  const e = t * t * t;
  return [
    a * c.p0[0] + b * c.p1[0] + d * c.p2[0] + e * c.p3[0],
    a * c.p0[1] + b * c.p1[1] + d * c.p2[1] + e * c.p3[1],
  ];
}

function PipelineCanvas() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas ? canvas.getContext("2d") : null;
    if (!wrap || !canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const indexOf: Record<string, number> = {};
    NODES.forEach((node, i) => {
      indexOf[node.id] = i;
    });
    const edges = EDGES.map(([from, to]) => ({ from: indexOf[from], to: indexOf[to] }));
    const outgoing: number[][] = NODES.map(() => []);
    edges.forEach((edge, i) => outgoing[edge.from].push(i));

    let width = 0;
    let height = 0;
    let dpr = 1;
    let boxes: Box[] = [];
    let curves: Curve[] = [];
    let particles: Particle[] = [];
    const pulse = NODES.map(() => 0);
    const heat = edges.map(() => 0);
    let hover = -1;
    let mono = "ui-monospace, SFMono-Regular, Menlo, monospace";
    let sans = "ui-sans-serif, system-ui, sans-serif";

    const sprites: Record<string, HTMLCanvasElement> = {};
    const sprite = (color: string) => {
      if (sprites[color]) return sprites[color];
      const s = document.createElement("canvas");
      s.width = 64;
      s.height = 64;
      const sctx = s.getContext("2d");
      if (sctx) {
        const g = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, "rgba(255,255,255,1)");
        g.addColorStop(0.18, rgba(color, 0.95));
        g.addColorStop(0.45, rgba(color, 0.3));
        g.addColorStop(1, rgba(color, 0));
        sctx.fillStyle = g;
        sctx.fillRect(0, 0, 64, 64);
      }
      sprites[color] = s;
      return s;
    };

    const roundRect = (x: number, y: number, w: number, h: number, r: number) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    };

    const layout = () => {
      const rect = wrap.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const nodeH = width < 380 ? 36 : 40;
      boxes = NODES.map((node) => {
        const w = Math.max(node.w * width, 66);
        const cx = node.x * width;
        const cy = node.y * height;
        return { x: cx - w / 2, y: cy - nodeH / 2, w, h: nodeH, cx, cy };
      });

      curves = edges.map((edge) => {
        const a = boxes[edge.from];
        const b = boxes[edge.to];
        let p0: Point;
        let p1: Point;
        let p2: Point;
        let p3: Point;
        if (Math.abs(a.cy - b.cy) < 4) {
          const dir = b.cx > a.cx ? 1 : -1;
          p0 = [a.cx + (dir * a.w) / 2, a.cy];
          p3 = [b.cx - (dir * b.w) / 2, b.cy];
          const d = (p3[0] - p0[0]) * 0.45;
          p1 = [p0[0] + d, p0[1]];
          p2 = [p3[0] - d, p3[1]];
        } else {
          p0 = [a.cx, a.y + a.h];
          p3 = [b.cx, b.y];
          const d = (p3[1] - p0[1]) * 0.55;
          p1 = [p0[0], p0[1] + d];
          p2 = [p3[0], p3[1] - d];
        }
        const curve: Curve = { p0, p1, p2, p3, length: 0 };
        let prev = p0;
        for (let i = 1; i <= 20; i++) {
          const pt = pointOn(curve, i / 20);
          curve.length += Math.hypot(pt[0] - prev[0], pt[1] - prev[1]);
          prev = pt;
        }
        return curve;
      });

      const styles = getComputedStyle(canvas);
      const monoVar = styles.getPropertyValue("--font-mono").trim();
      const sansVar = styles.getPropertyValue("--font-sans").trim();
      if (monoVar) mono = `${monoVar}, ui-monospace, monospace`;
      if (sansVar) sans = `${sansVar}, ui-sans-serif, system-ui, sans-serif`;
    };

    let spawnIn = 0;
    const update = (dt: number) => {
      spawnIn -= dt;
      if (spawnIn <= 0) {
        const edge = Math.floor(Math.random() * 4); // the four source edges
        particles.push({ edge, t: 0, color: COLOR[NODES[edges[edge].from].kind], trail: [] });
        spawnIn = 0.2 + Math.random() * 0.3;
      }

      const speed = Math.max(70, width * 0.21);
      const alive: Particle[] = [];
      for (const p of particles) {
        p.t += (speed * dt) / Math.max(curves[p.edge].length, 1);
        if (p.t >= 1) {
          const target = edges[p.edge].to;
          pulse[target] = 1;
          heat[p.edge] = Math.min(1, heat[p.edge] + 0.35);
          const next = outgoing[target];
          if (next.length === 0) continue;
          p.edge = next[Math.floor(Math.random() * next.length)];
          p.t = 0;
          p.color = COLOR[NODES[target].kind];
        }
        const pos = pointOn(curves[p.edge], p.t);
        p.trail.push(pos[0], pos[1]);
        if (p.trail.length > 20) p.trail.splice(0, 2);
        alive.push(p);
      }
      particles = alive;

      for (let i = 0; i < pulse.length; i++) pulse[i] = Math.max(0, pulse[i] - dt * 1.7);
      for (let i = 0; i < heat.length; i++) heat[i] = Math.max(0, heat[i] - dt * 0.55);
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";

      // Lakehouse group frame
      const bronze = boxes[indexOf.bronze];
      const gold = boxes[indexOf.gold];
      const gx = bronze.x - 12;
      const gy = bronze.y - 28;
      const gw = gold.x + gold.w + 12 - gx;
      const gh = bronze.h + 40;
      roundRect(gx, gy, gw, gh, 14);
      ctx.fillStyle = "rgba(255,255,255,0.018)";
      ctx.fill();
      ctx.setLineDash([3, 5]);
      ctx.strokeStyle = "rgba(255,255,255,0.13)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = `500 9px ${mono}`;
      ctx.fillStyle = "rgba(154,162,183,0.8)";
      ctx.textAlign = "right";
      ctx.fillText("LAKEHOUSE · ONELAKE", gx + gw - 12, gy + 13);
      ctx.textAlign = "left";

      // Edges
      curves.forEach((c, i) => {
        ctx.beginPath();
        ctx.moveTo(c.p0[0], c.p0[1]);
        ctx.bezierCurveTo(c.p1[0], c.p1[1], c.p2[0], c.p2[1], c.p3[0], c.p3[1]);
        ctx.strokeStyle = "rgba(255,255,255,0.085)";
        ctx.lineWidth = 1;
        ctx.stroke();
        if (heat[i] > 0.01) {
          ctx.strokeStyle = rgba(COLOR[NODES[edges[i].from].kind], heat[i] * 0.5);
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      });

      // Particles (additive glow)
      ctx.globalCompositeOperation = "lighter";
      particles.forEach((p) => {
        const trail = p.trail;
        const n = trail.length / 2;
        for (let i = 1; i < n; i++) {
          ctx.strokeStyle = rgba(p.color, (i / n) * 0.6);
          ctx.lineWidth = 0.8 + (i / n) * 1.4;
          ctx.beginPath();
          ctx.moveTo(trail[(i - 1) * 2], trail[(i - 1) * 2 + 1]);
          ctx.lineTo(trail[i * 2], trail[i * 2 + 1]);
          ctx.stroke();
        }
        if (n > 0) {
          ctx.drawImage(sprite(p.color), trail[trail.length - 2] - 10, trail[trail.length - 1] - 10, 20, 20);
        }
      });
      ctx.globalCompositeOperation = "source-over";

      // Nodes
      boxes.forEach((box, i) => {
        const node = NODES[i];
        const color = COLOR[node.kind];
        const glow = Math.max(pulse[i], hover === i ? 0.9 : 0);

        ctx.save();
        if (glow > 0.02) {
          ctx.shadowColor = rgba(color, 0.75 * glow);
          ctx.shadowBlur = 24 * glow;
        }
        roundRect(box.x, box.y, box.w, box.h, 10);
        ctx.fillStyle = "rgba(11,14,23,0.96)";
        ctx.fill();
        ctx.restore();

        roundRect(box.x + 0.5, box.y + 0.5, box.w - 1, box.h - 1, 10);
        ctx.strokeStyle = glow > 0.02 ? rgba(color, 0.25 + glow * 0.6) : "rgba(255,255,255,0.11)";
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(box.x + 12, box.cy, 3, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();

        ctx.font = `500 ${box.w < 92 ? 10 : 11}px ${mono}`;
        ctx.fillStyle = "#e8ecf4";
        ctx.fillText(node.label, box.x + 22, box.cy - 6, box.w - 28);
        ctx.font = `400 9px ${mono}`;
        ctx.fillStyle = "rgba(154,162,183,0.9)";
        ctx.fillText(node.sub, box.x + 22, box.cy + 8, box.w - 28);
      });

      // Tooltip
      if (hover >= 0) {
        const box = boxes[hover];
        const node = NODES[hover];
        ctx.font = `500 11.5px ${sans}`;
        const tw = ctx.measureText(node.info).width + 24;
        const th = 28;
        const tx = Math.min(Math.max(box.cx - tw / 2, 6), width - tw - 6);
        let ty = box.y - th - 8;
        if (ty < 4) ty = box.y + box.h + 8;
        roundRect(tx, ty, tw, th, 8);
        ctx.fillStyle = "rgba(5,6,11,0.97)";
        ctx.fill();
        ctx.strokeStyle = rgba(COLOR[node.kind], 0.55);
        ctx.stroke();
        ctx.fillStyle = "#e8ecf4";
        ctx.fillText(node.info, tx + 12, ty + th / 2);
      }
    };

    const seedStatic = () => {
      particles = curves.map((c, i) => {
        heat[i] = 0.35;
        const pos = pointOn(c, 0.55);
        return { edge: i, t: 0.55, color: COLOR[NODES[edges[i].from].kind], trail: [pos[0], pos[1]] };
      });
    };

    let frame = 0;
    let last = 0;
    let running = false;
    let visible = true;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      update(dt);
      draw();
      frame = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || reduce) return;
      running = true;
      last = performance.now();
      frame = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(frame);
    };

    layout();
    if (reduce) {
      seedStatic();
    } else {
      for (let i = 0; i < 300; i++) update(1 / 60); // pre-warm so the flow is already running
    }
    draw();

    const resizeObserver = new ResizeObserver(() => {
      layout();
      if (reduce) seedStatic();
      else particles.forEach((p) => (p.trail = []));
      draw();
    });
    resizeObserver.observe(wrap);

    const intersection = new IntersectionObserver(
      (entries) => {
        visible = entries[0] ? entries[0].isIntersecting : true;
        if (visible && !document.hidden) start();
        else stop();
      },
      { threshold: 0.05 }
    );
    intersection.observe(wrap);

    const onVisibility = () => {
      if (document.hidden) stop();
      else if (visible) start();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      let found = -1;
      boxes.forEach((box, i) => {
        if (x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h) found = i;
      });
      if (found !== hover) {
        hover = found;
        if (!running) draw();
      }
    };
    const onPointerLeave = () => {
      hover = -1;
      if (!running) draw();
    };
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerdown", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);

    return () => {
      stop();
      resizeObserver.disconnect();
      intersection.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerdown", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <div ref={wrapRef} className="absolute inset-0">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Animated data-lineage diagram: data flows from SQL Server, APIs, files and event streams through Data Factory pipelines into a bronze, silver and gold lakehouse, then into a semantic model that serves Power BI reports, paginated reports and apps."
        className="block h-full w-full"
      />
    </div>
  );
}

function LiveMetrics() {
  const ref = useRef<HTMLDListElement>(null);
  const inView = useInView(ref);
  const [metrics, setMetrics] = useState({ rows: 1284553, throughput: 12.4, latency: 184 });

  useEffect(() => {
    // Only ticks while on screen, so it never adds work while the visitor scrolls elsewhere.
    if (!inView || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      setMetrics((prev) => ({
        rows: prev.rows + 9000 + Math.round(Math.random() * 7000),
        throughput: Math.min(16.5, Math.max(9.5, prev.throughput + (Math.random() - 0.5) * 1.4)),
        latency: Math.min(240, Math.max(140, prev.latency + (Math.random() - 0.5) * 26)),
      }));
    }, 1200);
    return () => clearInterval(id);
  }, [inView]);

  const items = [
    { label: "rows processed", value: metrics.rows.toLocaleString("en-US") },
    { label: "throughput", value: `${metrics.throughput.toFixed(1)}k rows/s` },
    { label: "p95 latency", value: `${Math.round(metrics.latency)} ms` },
  ];

  return (
    <dl ref={ref} className="grid grid-cols-3 border-t border-white/[0.06]">
      {items.map((item, i) => (
        <div
          key={item.label}
          className={`px-4 py-3.5 sm:px-5 ${i > 0 ? "border-l border-white/[0.06]" : ""}`}
        >
          <dt className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-ink-400">
            {item.label}
          </dt>
          <dd className="mt-1 font-mono text-[0.8rem] tabular-nums text-ink-100 sm:text-sm">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** The framed "lineage view" card shown in the hero. */
export default function PipelineCard() {
  const glowRef = useLiveWhileVisible<HTMLDivElement>();

  return (
    <div ref={glowRef} className="panel glow-border relative overflow-hidden rounded-[1.75rem] bg-ink-900/60">
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-3.5">
        <div className="flex min-w-0 items-center gap-3 font-mono text-[0.72rem] text-ink-300">
          <span aria-hidden className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          </span>
          <span className="truncate">
            lineage<span className="text-ink-500"> / </span>
            <span className="text-ink-100">sales-analytics</span>
          </span>
        </div>
        <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.08] px-2.5 py-1 font-mono text-[0.66rem] uppercase tracking-[0.12em] text-emerald-300">
          <span className="pulse-dot" />
          Live
        </span>
      </div>
      <div className="relative h-[400px] sm:h-[470px]">
        <PipelineCanvas />
      </div>
      <LiveMetrics />
    </div>
  );
}
