"use client";

import { useEffect, useRef, useState } from "react";

const INTERACTIVE = "a, button, [role='button'], label, select, summary";
const TEXT = "input, textarea, [contenteditable='true']";

/**
 * Two-part cursor: a dot pinned exactly to the pointer (no lag, so it never feels "floaty")
 * and a ring that eases after it. One rAF loop writes transforms directly with
 * frame-rate-independent damping, so it feels the same at 60 Hz and 120 Hz, React never
 * re-renders on pointer moves, and the loop sleeps once the ring has caught up.
 *
 * data-cursor="label" on any element grows the ring and shows the label;
 * data-cursor="hide" hides it (e.g. over the portal button, which has its own).
 * Text fields keep the native I-beam. Leaving the window fades the cursor out.
 */
export default function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)");
    const sync = () => {
      setEnabled(fine.matches);
      document.documentElement.classList.toggle("has-cursor", fine.matches);
    };
    sync();
    fine.addEventListener("change", sync);
    return () => {
      fine.removeEventListener("change", sync);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  useEffect(() => {
    const w = wrap.current;
    const r = ring.current;
    const d = dot.current;
    if (!enabled || !w || !r || !d) return;

    let tx = -100;
    let ty = -100;
    let rx = -100;
    let ry = -100;
    let raf = 0;
    let last = 0;
    let visible = false;
    let mode: string | null = null;

    const place = (el: HTMLElement, x: number, y: number) => {
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };
    const show = (v: boolean) => {
      if (visible === v) return;
      visible = v;
      w.style.opacity = v ? "1" : "0";
    };
    const frame = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 1 / 20) : 1 / 60;
      last = now;
      const k = 1 - Math.exp(-dt * 20); // ≈0.28 of the gap per 60 Hz frame, same feel at any refresh rate
      rx += (tx - rx) * k;
      ry += (ty - ry) * k;
      place(r, rx, ry);
      if (Math.abs(tx - rx) + Math.abs(ty - ry) > 0.15) raf = requestAnimationFrame(frame);
      else {
        place(r, (rx = tx), (ry = ty));
        raf = 0;
        last = 0;
      }
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      tx = e.clientX;
      ty = e.clientY;
      place(d, tx, ty);
      if (!visible) {
        // re-entering the window: start the ring under the pointer instead of sweeping in from the old spot
        place(r, (rx = tx), (ry = ty));
        show(true);
      }
      if (!raf) raf = requestAnimationFrame(frame);

      const t = e.target as Element | null;
      const tagged = t?.closest?.("[data-cursor]") as HTMLElement | null;
      const v = tagged?.dataset.cursor || null;
      const next = v ?? (t?.closest?.(TEXT) ? "text" : t?.closest?.(INTERACTIVE) ? "link" : null);
      if (next !== mode) {
        mode = next;
        const builtin = next === "hide" || next === "text" || next === "link";
        w.dataset.mode = builtin ? next : next ? "label" : "";
        setLabel(next && !builtin ? next : null);
      }
    };
    const hide = () => show(false);
    const out = (e: MouseEvent) => {
      if (!e.relatedTarget) show(false);
    };
    const down = () => {
      w.dataset.down = "1";
    };
    const up = () => {
      w.dataset.down = "";
    };

    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("mouseleave", hide);
    document.addEventListener("mouseout", out);
    window.addEventListener("blur", hide);
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointerup", up, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("mouseleave", hide);
      document.removeEventListener("mouseout", out);
      window.removeEventListener("blur", hide);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div ref={wrap} aria-hidden className="cursor-root pointer-events-none fixed inset-0 z-[120]" style={{ opacity: 0 }}>
      <div ref={ring} className="absolute left-0 top-0 will-change-transform">
        <div className="cursor-ring grid place-items-center rounded-full">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em]">{label}</span>
        </div>
      </div>
      <div ref={dot} className="absolute left-0 top-0 will-change-transform">
        <div className="cursor-dot rounded-full bg-[var(--accent)]" />
      </div>
    </div>
  );
}
