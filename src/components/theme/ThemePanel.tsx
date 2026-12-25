"use client";

import { m as motion } from "framer-motion";
import { ACCENTS, FLAVORS, FLAVOR_LABELS, PALETTES } from "@/lib/catppuccin";
import { useTheme } from "@/context/theme";

/** The whole theme engine UI: 4 flavours, 14 accents, ambient ink toggle. Reused by the bento card later. */
export default function ThemePanel() {
  const { flavor, accent, bgEffect, setFlavor, setAccent, setBgEffect } = useTheme();

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-baseline justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-ctp-subtext0">Theme engine</span>
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--accent)]">
          {FLAVOR_LABELS[flavor]} / {accent}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Catppuccin flavour">
        {FLAVORS.map((f) => {
          const p = PALETTES[f];
          const active = f === flavor;
          return (
            <button
              key={f}
              role="radio"
              aria-checked={active}
              onClick={() => setFlavor(f)}
              className="group relative flex items-center gap-3 overflow-hidden rounded-xl border px-3 py-2.5 text-left transition-colors"
              style={{
                background: p.base,
                color: p.text,
                borderColor: active ? p[accent] : "color-mix(in srgb, var(--ctp-text) 10%, transparent)",
              }}
            >
              <span className="flex -space-x-1.5">
                {[p.crust, p.surface1, p[accent]].map((c, i) => (
                  <span key={i} className="h-3.5 w-3.5 rounded-full ring-1 ring-black/10" style={{ background: c }} />
                ))}
              </span>
              <span className="font-display text-lg italic leading-none">{FLAVOR_LABELS[f]}</span>
              {active && (
                <motion.span layoutId="flavor-dot" className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full" style={{ background: p[accent] }} />
              )}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-7 gap-2" role="radiogroup" aria-label="Accent colour">
        {ACCENTS.map((a) => {
          const active = a === accent;
          return (
            <button
              key={a}
              role="radio"
              aria-checked={active}
              aria-label={a}
              title={a}
              onClick={() => setAccent(a)}
              className="relative grid aspect-square place-items-center rounded-full transition-transform duration-300 hover:scale-110"
            >
              <span className="h-full w-full rounded-full" style={{ background: `var(--ctp-${a})` }} />
              {active && (
                <motion.span
                  layoutId="accent-ring"
                  className="absolute -inset-[3px] rounded-full border-[1.5px]"
                  style={{ borderColor: `var(--ctp-${a})` }}
                  transition={{ type: "spring", stiffness: 420, damping: 30 }}
                />
              )}
            </button>
          );
        })}
      </div>

      <button
        role="switch"
        aria-checked={bgEffect}
        onClick={() => setBgEffect(!bgEffect)}
        className="flex items-center justify-between rounded-xl border border-[color-mix(in_srgb,var(--ctp-text)_10%,transparent)] px-3 py-2.5"
      >
        <span className="flex flex-col items-start">
          <span className="text-sm text-[var(--ctp-text)]">Ambient ink</span>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ctp-subtext0">WebGL fluid background</span>
        </span>
        <span
          className="relative h-6 w-11 rounded-full transition-colors"
          style={{ background: bgEffect ? "var(--accent)" : "var(--ctp-surface1)" }}
        >
          <motion.span
            className="absolute top-1 h-4 w-4 rounded-full bg-[var(--ctp-crust)]"
            animate={{ left: bgEffect ? 24 : 4 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
          />
        </span>
      </button>
    </div>
  );
}
