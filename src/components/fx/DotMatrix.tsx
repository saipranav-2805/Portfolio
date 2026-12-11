"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "@/context/theme";

/**
 * Dot-matrix canvas: a grid of dots whose size and colour come from a "scene"
 * function. Each scene is a tiny animated diagram of what the card is about.
 * `active` (hover) speeds the scene up; it pauses off-screen.
 */
export type SceneName = "server" | "brain" | "layout" | "cpu";
type Out = { v: number; a: number }; // v: brightness 0..1, a: accent weight 0..1
type Scene = (x: number, y: number, C: number, R: number, t: number, o: Out) => void;

const SPACING = 12;
const fract = (n: number) => n - Math.floor(n);
const hash = (n: number) => fract(Math.sin(n * 127.1) * 43758.5453);

function segDist(px: number, py: number, ax: number, ay: number, bx: number, by: number) {
  const dx = bx - ax, dy = by - ay;
  const l = dx * dx + dy * dy || 1;
  const k = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l));
  return Math.hypot(px - (ax + k * dx), py - (ay + k * dy));
}
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/* ── scenes ─────────────────────────────────────────────────────────────── */

// Backend: three server racks, packets streaming along lanes between them.
const server: Scene = (x, y, C, R, t, o) => {
  const nodes = [0.14, 0.5, 0.86].map((u) => Math.round(u * (C - 1)));
  const top = Math.round(R * 0.2), bot = Math.round(R * 0.8);
  for (let n = 0; n < 3; n++) {
    const cx = nodes[n];
    if (Math.abs(x - cx) <= 1 && y >= top && y <= bot) {
      const slot = (y - top) % 3 === 0;
      o.v = slot ? 0.25 : 0.62;
      if (x === cx + 1 && !slot && hash(n * 31 + y + Math.floor(t * 3)) > 0.6) { o.v = 1; o.a = 1; }
      return;
    }
  }
  const lanes = [0.35, 0.5, 0.65].map((v) => Math.round(v * (R - 1)));
  for (let l = 0; l < 3; l++) {
    if (y !== lanes[l]) continue;
    if (x <= nodes[0] + 1 || x >= nodes[2] - 1 || Math.abs(x - nodes[1]) <= 1) return;
    o.v = 0.14;
    for (let p = 0; p < 2; p++) {
      const dir = (l + p) % 2 ? 1 : -1;
      const head = fract(t * (0.22 + l * 0.05) + p * 0.5 + l * 0.31);
      const span = nodes[2] - nodes[0];
      const px = dir > 0 ? nodes[0] + head * span : nodes[2] - head * span;
      const d = (x - px) * dir;
      if (d <= 0.6 && d > -5) {
        const k = d > -0.6 ? 1 : 1 + d / 5;
        o.v = Math.max(o.v, k);
        o.a = Math.max(o.a, k);
      }
    }
  }
};

// Applied AI: a 3-4-2 network with signals travelling along the edges.
const brainLayers = [3, 4, 2];
const brain: Scene = (x, y, C, R, t, o) => {
  const pts = brainLayers.map((n, li) =>
    Array.from({ length: n }, (_, i) => [lerp(C * 0.14, C * 0.86, li / 2), ((i + 1) / (n + 1)) * (R - 1)] as const)
  );
  for (let li = 0; li < pts.length; li++)
    for (let i = 0; i < pts[li].length; i++) {
      const [nx, ny] = pts[li][i];
      const d = Math.hypot(x - nx, y - ny);
      if (d < 1.6) {
        const pulse = 0.5 + 0.5 * Math.sin(t * 2.4 + li * 1.7 + i);
        o.v = 0.55 + pulse * 0.45;
        o.a = pulse > 0.75 ? 1 : 0.15;
        return;
      }
    }
  let e = 0;
  for (let li = 0; li < pts.length - 1; li++)
    for (const [ax, ay] of pts[li])
      for (const [bx, by] of pts[li + 1]) {
        e++;
        const d = segDist(x, y, ax, ay, bx, by);
        if (d > 0.55) continue;
        o.v = Math.max(o.v, 0.13);
        const ph = fract(t * 0.45 + hash(e) * 7);
        const sx = lerp(ax, bx, ph), sy = lerp(ay, by, ph);
        const s = Math.hypot(x - sx, y - sy);
        if (s < 1.3) {
          const k = 1 - s / 1.3;
          o.v = Math.max(o.v, k);
          o.a = Math.max(o.a, k);
        }
      }
};

// Full-stack: a browser window whose layout assembles itself, then resets.
const layout: Scene = (x, y, C, R, t, o) => {
  const L = 1, T = 1, Rt = C - 2, B = R - 2;
  if (x < L || x > Rt || y < T || y > B) return;
  const p = fract(t * 0.16);
  const fade = p > 0.88 ? 1 - (p - 0.88) / 0.12 : 1;
  const edge = x === L || x === Rt || y === T || y === B;
  if (edge || y === T + 2) { o.v = 0.42; return; }
  if (y === T + 1) {
    if (x === L + 2 || x === L + 4 || x === L + 6) { o.v = 0.8; o.a = x === L + 2 ? 1 : 0; }
    return;
  }
  const sideW = Math.round(C * 0.2);
  const reveal = (start: number, on: () => void) => { if (p > start) { on(); o.v *= fade; o.a *= fade; } };
  if (x <= L + sideW) {
    reveal(0.08, () => { o.v = (y - T) % 2 ? 0.3 : 0.55; });
    if (x === L + sideW) o.v = 0.42;
    return;
  }
  if (y <= T + 5) return reveal(0.2, () => { o.v = y === T + 4 && x < L + sideW + 12 ? 0.9 : 0.22; o.a = y === T + 4 ? 0.6 : 0; });
  const gx = x - (L + sideW + 2), gy = y - (T + 7);
  const cw = Math.max(4, Math.floor((Rt - (L + sideW + 2)) / 3));
  const col = Math.floor(gx / cw), row = Math.floor(gy / 4);
  if (gx < 0 || gy < 0 || col > 2 || gx % cw === cw - 1 || gy % 4 === 3) return;
  const i = row * 3 + col;
  reveal(0.3 + i * 0.07, () => {
    o.v = 0.5;
    if (gy % 4 === 0) { o.v = 0.85; o.a = hash(i) > 0.5 ? 1 : 0.3; }
  });
};

// Embedded: a chip with traces running off it and pulses riding the traces.
const traces: [number, number][][] = [
  [[0.38, 0.4], [0.2, 0.4], [0.2, 0.15], [0.04, 0.15]],
  [[0.38, 0.6], [0.12, 0.6], [0.12, 0.85]],
  [[0.62, 0.35], [0.8, 0.35], [0.8, 0.12], [0.97, 0.12]],
  [[0.62, 0.65], [0.88, 0.65], [0.88, 0.9]],
  [[0.5, 0.25], [0.5, 0.05]],
  [[0.5, 0.75], [0.5, 0.82], [0.68, 0.82], [0.68, 0.97]],
];
const cpu: Scene = (x, y, C, R, t, o) => {
  const u = x / (C - 1), v = y / (R - 1);
  const cx0 = Math.round(0.38 * (C - 1)), cx1 = Math.round(0.62 * (C - 1));
  const cy0 = Math.round(0.25 * (R - 1)), cy1 = Math.round(0.75 * (R - 1));
  if (x >= cx0 && x <= cx1 && y >= cy0 && y <= cy1) {
    const border = x === cx0 || x === cx1 || y === cy0 || y === cy1;
    o.v = border ? 0.75 : (x + y) % 2 ? 0.18 : 0.32;
    const core = Math.hypot(u - 0.5, (v - 0.5) * (R / C)) < 0.04;
    if (core) { o.v = 0.7 + 0.3 * Math.sin(t * 3); o.a = 1; }
    return;
  }
  traces.forEach((path, pi) => {
    let total = 0;
    const lens = path.slice(1).map((pt, i) => {
      const l = Math.hypot((pt[0] - path[i][0]) * (C - 1), (pt[1] - path[i][1]) * (R - 1));
      total += l;
      return l;
    });
    const head = fract(t * 0.3 + hash(pi + 3)) * total;
    let acc = 0;
    for (let i = 0; i < lens.length; i++) {
      const ax = path[i][0] * (C - 1), ay = path[i][1] * (R - 1);
      const bx = path[i + 1][0] * (C - 1), by = path[i + 1][1] * (R - 1);
      if (segDist(x, y, ax, ay, bx, by) < 0.55) {
        o.v = Math.max(o.v, 0.3);
        const along = acc + Math.hypot(x - ax, y - ay);
        const d = head - along;
        if (d >= -0.6 && d < 4) {
          const k = d < 0.6 ? 1 : 1 - d / 4;
          o.v = Math.max(o.v, k);
          o.a = Math.max(o.a, k);
        }
        if (i === lens.length - 1 && Math.hypot(x - bx, y - by) < 0.8) o.v = Math.max(o.v, 0.7);
      }
      acc += lens[i];
    }
  });
};

const SCENES: Record<SceneName, Scene> = { server, brain, layout, cpu };

function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", "").trim() || "888888", 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export default function DotMatrix({ scene, active, className = "" }: { scene: SceneName; active: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  const { flavor, accent, palette, accentHex } = useTheme();
  const themeKey = useRef(0);
  const colorsRef = useRef({ dim: palette.surface1, text: palette.text, accent: accentHex });

  useEffect(() => {
    activeRef.current = active;
  }, [active]);
  useEffect(() => {
    colorsRef.current = { dim: palette.surface1, text: palette.text, accent: accentHex };
    themeKey.current++;
  }, [flavor, accent, palette, accentHex]);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fn = SCENES[scene];
    const o: Out = { v: 0, a: 0 };
    let C = 0, R = 0, dpr = 1;
    let dim: number[] = [0, 0, 0], txt: number[] = [0, 0, 0], acc: number[] = [0, 0, 0];
    let seenTheme = -1;

    const readColors = () => {
      const p = colorsRef.current;
      dim = rgb(p.dim);
      txt = rgb(p.text);
      acc = rgb(p.accent);
      seenTheme = themeKey.current;
    };

    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      C = Math.max(8, Math.floor(canvas.clientWidth / SPACING));
      R = Math.max(6, Math.floor(canvas.clientHeight / SPACING));
    };
    size();
    readColors();

    let t = hash(scene.length) * 10;
    let speed = 1;
    let last = performance.now();
    let onScreen = false;
    let raf = 0;

    const draw = () => {
      if (seenTheme !== themeKey.current) readColors();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      const ox = (canvas.clientWidth - (C - 1) * SPACING) / 2;
      const oy = (canvas.clientHeight - (R - 1) * SPACING) / 2;
      for (let y = 0; y < R; y++)
        for (let x = 0; x < C; x++) {
          o.v = 0;
          o.a = 0;
          fn(x, y, C, R, t, o);
          const v = Math.min(1, o.v);
          const base = v <= 0.01;
          const c = base ? dim : [0, 1, 2].map((i) => lerp(lerp(dim[i], txt[i], Math.min(1, v * 1.5)), acc[i], Math.min(1, o.a * 1.15)));
          ctx.fillStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${base ? 0.5 : 0.6 + v * 0.4})`;
          ctx.beginPath();
          ctx.arc(ox + x * SPACING, oy + y * SPACING, base ? 1.25 : 1.5 + v * 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!onScreen || document.hidden) return;
      speed = lerp(speed, activeRef.current ? 2.6 : 1, 0.08);
      t += dt * speed;
      draw();
    };

    const io = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting));
    io.observe(canvas);
    const ro = new ResizeObserver(() => {
      size();
      draw();
    });
    ro.observe(canvas);
    if (reduced) draw();
    else raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, [scene]);

  return <canvas ref={ref} aria-hidden className={`block h-full w-full ${className}`} />;
}
