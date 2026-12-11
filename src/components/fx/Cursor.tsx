"use client";

import { motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useState } from "react";

/**
 * Two-part cursor: a precise dot and a lagging ring on spring physics.
 * Any element with data-cursor="label" grows the ring and shows the label;
 * data-cursor="hide" hides it (e.g. over the portal button, which has its own).
 */
export default function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const [hidden, setHidden] = useState(false);
  const [down, setDown] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 420, damping: 34, mass: 0.6 });
  const ry = useSpring(y, { stiffness: 420, damping: 34, mass: 0.6 });

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)");
    const sync = () => {
      setEnabled(fine.matches);
      document.documentElement.classList.toggle("has-cursor", fine.matches);
    };
    sync();
    fine.addEventListener("change", sync);
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      document.documentElement.style.setProperty("--mx", `${e.clientX}px`);
      document.documentElement.style.setProperty("--my", `${e.clientY}px`);
      const el = (e.target as Element | null)?.closest?.("[data-cursor]") as HTMLElement | null;
      const v = el?.dataset.cursor ?? null;
      setHidden(v === "hide");
      setLabel(v && v !== "hide" ? v : null);
    };
    const leave = () => setHidden(true);
    const enter = () => setHidden(false);
    const press = () => setDown(true);
    const release = () => setDown(false);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    document.addEventListener("pointerenter", enter);
    window.addEventListener("pointerdown", press);
    window.addEventListener("pointerup", release);
    return () => {
      fine.removeEventListener("change", sync);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      document.removeEventListener("pointerenter", enter);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", release);
    };
  }, [x, y]);

  if (!enabled) return null;
  const size = label ? 84 : 34;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[120]">
      <motion.div
        className="cursor-ring absolute left-0 top-0 grid place-items-center rounded-full"
        style={{ x: rx, y: ry, translateX: "-50%", translateY: "-50%" }}
        animate={{ width: size, height: size, opacity: hidden ? 0 : 1, scale: down ? 0.82 : 1 }}
        transition={{ type: "spring", stiffness: 380, damping: 26 }}
      >
        <motion.span
          className="font-mono text-[10px] uppercase tracking-[0.18em]"
          animate={{ opacity: label ? 1 : 0, y: label ? 0 : 6 }}
        >
          {label}
        </motion.span>
      </motion.div>
      <motion.div
        className="absolute left-0 top-0 h-[6px] w-[6px] rounded-full bg-[var(--accent)]"
        style={{ x, y, translateX: "-50%", translateY: "-50%" }}
        animate={{ opacity: hidden || label ? 0 : 1 }}
      />
    </div>
  );
}
