"use client";

import { useEffect, useRef, useState } from "react";
import { ACCENTS, PALETTES } from "@/lib/catppuccin";
import { useTheme } from "@/context/theme";
import { createFluid, hexToRgb, type Fluid } from "./fluid";

type RGB = [number, number, number];
type Queued = { at: number; run: (f: Fluid) => void };

/** Accent plus its two Catppuccin neighbours: peach → maroon / peach / yellow. */
function inkSet(flavor: keyof typeof PALETTES, accent: (typeof ACCENTS)[number]): RGB[] {
  const p = PALETTES[flavor];
  const i = ACCENTS.indexOf(accent);
  const prev = ACCENTS[(i - 1 + ACCENTS.length) % ACCENTS.length];
  const next = ACCENTS[(i + 1) % ACCENTS.length];
  return [p[accent], p[prev], p[accent], p[next]].map(hexToRgb);
}

const scale = (c: RGB, k: number): RGB => [c[0] * k, c[1] * k, c[2] * k];

/**
 * Full-bleed ink simulation behind the hero. Listens to the window pointer (so
 * content above it stays clickable) and to two custom events:
 *   "ink:sweep"  – the intro stroke that writes across the name
 *   "ink:burst"  – { x, y } client px, used by the portal button
 */
export default function InkCanvas({ className = "" }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const fluidRef = useRef<Fluid | null>(null);
  const theme = useTheme();
  const { accent, bgEffect } = theme;
  // the first screen stays dark in the light theme (see buildThemeCss), and so does the ink on it
  const flavor = theme.isLight ? "mocha" : theme.flavor;
  const base = PALETTES[flavor].base;
  const [failed, setFailed] = useState(false);

  // Theme → shader uniforms and ink colours, without restarting the sim.
  const colorsRef = useRef<RGB[]>(inkSet(flavor, accent));
  const baseRef = useRef(base);
  useEffect(() => {
    colorsRef.current = inkSet(flavor, accent);
    baseRef.current = base;
    fluidRef.current?.setBackground(hexToRgb(base), false);
  }, [flavor, accent, base]);

  const activeRef = useRef(bgEffect);
  useEffect(() => {
    activeRef.current = bgEffect;
  }, [bgEffect]);

  useEffect(() => {
    // A fresh canvas per mount: a context lost on unmount can never be reused (dev StrictMode remounts).
    const host = hostRef.current;
    if (!host) return;
    const canvas = document.createElement("canvas");
    canvas.className = "absolute inset-0 h-full w-full";
    host.appendChild(canvas);
    const fluid = createFluid(canvas, {
      simRes: 128,
      dyeRes: window.innerWidth < 768 ? 384 : 768,
      densityDissipation: 1.5,
      velocityDissipation: 1.1,
      pressure: 0.8,
      pressureIterations: 14,
      curl: 11,
      splatRadius: 0.18,
    });
    if (!fluid) {
      canvas.remove();
      // eslint-disable-next-line react-hooks/set-state-in-effect -- WebGL2 support is only knowable after mount
      setFailed(true);
      return;
    }
    fluidRef.current = fluid;
    canvas.style.background = "var(--ctp-base)";
    fluid.setBackground(hexToRgb(baseRef.current), false);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const queue: Queued[] = [];
    const intensity = () => 0.2;
    let colorIdx = 0;
    const color = (k = 1) => scale(colorsRef.current[colorIdx % colorsRef.current.length], intensity() * k);
    const colorTimer = window.setInterval(() => colorIdx++, 700);

    // ── pointer ────────────────────────────────────────────────────────────
    // Events only record the latest position; the frame loop turns it into ink once per frame,
    // so fast mice (or 1000 Hz polling) never force extra layout reads or GPU work.
    let last: { x: number; y: number } | null = null;
    let pending: { x: number; y: number } | null = null;
    const onMove = (e: PointerEvent) => {
      pending = { x: e.clientX, y: e.clientY };
    };
    const drainPointer = () => {
      if (!pending) return;
      const r = canvas.getBoundingClientRect();
      const x = (pending.x - r.left) / r.width;
      const y = 1 - (pending.y - r.top) / r.height;
      pending = null;
      if (x < 0 || x > 1 || y < 0 || y > 1) {
        last = null;
        return;
      }
      if (last && activeRef.current && !reduced) {
        const dx = (x - last.x) * 2300;
        const dy = (y - last.y) * 2300;
        if (Math.abs(dx) + Math.abs(dy) > 0.5) fluid.splat(x, y, dx, dy, color(0.55), 0.7);
      }
      last = { x, y };
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    // ── choreographed strokes ─────────────────────────────────────────────
    const sweep = () => {
      const start = performance.now();
      const n = 26;
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1);
        queue.push({
          at: start + t * 950,
          run: (f) => {
            const x = 0.06 + t * 0.9;
            const y = 0.36 + Math.sin(t * Math.PI * 2.2) * 0.07;
            f.splat(x, y, 900, Math.cos(t * Math.PI * 2.2) * 420, scale(colorsRef.current[i % 4], intensity() * 2.4), 1.4);
          },
        });
      }
    };
    const burst = (e: Event) => {
      const { x: cx, y: cy } = (e as CustomEvent<{ x: number; y: number }>).detail;
      const r = canvas.getBoundingClientRect();
      const x = (cx - r.left) / r.width;
      const y = 1 - (cy - r.top) / r.height;
      const now = performance.now();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        queue.push({
          at: now + i * 18,
          run: (f) => f.splat(x, y, Math.cos(a) * 2600, Math.sin(a) * 2600, scale(colorsRef.current[i % 4], intensity() * 4), 2.2),
        });
      }
    };
    window.addEventListener("ink:sweep", sweep);
    window.addEventListener("ink:burst", burst);

    // ── ambient drift ─────────────────────────────────────────────────────
    let nextAmbient = performance.now() + 3200;
    const ambient = (now: number) => {
      if (now < nextAmbient) return;
      nextAmbient = now + 2600 + Math.random() * 2200;
      const a = Math.random() * Math.PI * 2;
      fluid.splat(0.1 + Math.random() * 0.8, 0.15 + Math.random() * 0.7, Math.cos(a) * 700, Math.sin(a) * 700, color(1.3), 1.8);
    };

    // ── visibility ────────────────────────────────────────────────────────
    let onScreen = true;
    const io = new IntersectionObserver(([entry]) => (onScreen = entry.isIntersecting), { threshold: 0 });
    io.observe(canvas);
    const onResize = () => fluid.resize();
    window.addEventListener("resize", onResize);

    // ── loop ──────────────────────────────────────────────────────────────
    let raf = 0;
    let prev = performance.now();
    let frames = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((now - prev) / 1000, 1 / 60);
      prev = now;
      if (!onScreen || document.hidden || !activeRef.current) {
        last = pending = null;
        return;
      }
      if (reduced && frames > 240) return; // settle into a still composition
      frames++;
      drainPointer();
      for (let i = queue.length - 1; i >= 0; i--) {
        if (queue[i].at <= now) {
          queue[i].run(fluid);
          queue.splice(i, 1);
        }
      }
      if (!reduced) ambient(now);
      fluid.step(dt);
      fluid.render(now / 1000);
    };
    fluid.render(0); // paint the background immediately instead of a black first frame
    raf = requestAnimationFrame(loop);
    if (reduced) sweep();

    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(colorTimer);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("ink:sweep", sweep);
      window.removeEventListener("ink:burst", burst);
      window.removeEventListener("resize", onResize);
      io.disconnect();
      fluid.destroy();
      canvas.remove();
      fluidRef.current = null;
    };
  }, []);

  return (
    <div className={`pointer-events-none ${className}`} aria-hidden>
      <div ref={hostRef} className="absolute inset-0 transition-opacity duration-700" style={{ opacity: bgEffect && !failed ? 1 : 0 }} />
      {/* Static fallback when the effect is off or WebGL2 is unavailable */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          opacity: bgEffect && !failed ? 0 : 1,
          background:
            "radial-gradient(60% 50% at 70% 35%, color-mix(in srgb, var(--accent) 16%, transparent), transparent 70%), radial-gradient(40% 40% at 15% 80%, color-mix(in srgb, var(--accent) 8%, transparent), transparent 70%)",
        }}
      />
    </div>
  );
}
