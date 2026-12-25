"use client";

import { AnimatePresence, m as motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { createHitQueue, getCount, NAMESPACE, watch } from "@/lib/abacus";
import { ACCENTS } from "@/lib/catppuccin";
import { useTheme } from "@/context/theme";
import SpotCard from "@/components/ui/SpotCard";
import Kicker from "./Kicker";

const MINE_KEY = "sp-clicks-mine";
const GLOBAL_STEP = 100; // confetti every 100 clicks from everyone
const MY_MILESTONES = [1, 10, 25, 50, 100, 250, 500, 1000];

type Spark = { id: number; x: number; y: number; a: number };
type Bit = { id: number; x: number; y: number; dx: number; up: number; rot: number; color: string; w: number; h: number; delay: number };

/** Global clicker on Abacus: tactile keycap, optimistic +1, a throttled hit queue, a live stream, milestone confetti. */
export default function ClickerCard() {
  const { palette } = useTheme();
  const [total, setTotal] = useState<number | null>(null);
  const [mine, setMine] = useState(0);
  const [live, setLive] = useState<boolean | null>(null);
  const [sparks, setSparks] = useState<Spark[]>([]);
  const [ripples, setRipples] = useState<number[]>([]);
  const [bits, setBits] = useState<Bit[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const server = useRef(0); // highest value Abacus has reported
  const queue = useRef<ReturnType<typeof createHitQueue> | null>(null);
  const toastTimer = useRef<number | null>(null);
  const nextId = useRef(0);
  const card = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restore this visitor's own count once on mount
      setMine(Number(localStorage.getItem(MINE_KEY) ?? 0) || 0);
    } catch {
      /* storage unavailable */
    }
    // shown = what Abacus has confirmed + this visitor's clicks still waiting in the queue
    const show = (v: number) => {
      server.current = Math.max(server.current, v);
      setTotal(server.current + (queue.current?.pending ?? 0));
      setLive(true);
    };
    queue.current = createHitQueue("clicks", show);
    // The live connection waits until the card is nearly on screen: most of a first visit never needs it.
    let stop = () => {};
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        getCount("clicks")
          .then(show)
          .catch(() => setLive(false));
        stop = watch("clicks", show);
      },
      { rootMargin: "400px" },
    );
    if (card.current) near.observe(card.current);
    return () => {
      near.disconnect();
      stop();
    };
  }, []);

  const confetti = (cx: number, cy: number, label: string) => {
    const colors = ACCENTS.map((a) => palette[a]);
    const burst: Bit[] = Array.from({ length: 34 }, (_, i) => ({
      id: nextId.current++,
      x: cx,
      y: cy,
      dx: (Math.random() - 0.5) * 320,
      up: 90 + Math.random() * 120,
      rot: (Math.random() - 0.5) * 720,
      color: colors[(i * 5) % colors.length],
      w: 4 + Math.random() * 5,
      h: 6 + Math.random() * 8,
      delay: Math.random() * 0.12,
    }));
    setBits((b) => [...b.slice(-60), ...burst]);
    setToast(label);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2200);
  };

  const click = (e: React.MouseEvent<HTMLButtonElement>) => {
    const before = total ?? 0;
    const after = before + 1;
    queue.current?.push();
    setTotal(after);
    const myNext = mine + 1;
    setMine(myNext);
    try {
      localStorage.setItem(MINE_KEY, String(myNext));
    } catch {
      /* ignore */
    }

    const host = card.current!.getBoundingClientRect();
    const r = e.currentTarget.getBoundingClientRect();
    const cx = r.left + r.width / 2 - host.left;
    const cy = r.top + r.height / 2 - host.top;
    setSparks((s) => [...s.slice(-28), ...Array.from({ length: 8 }, (_, i) => ({ id: nextId.current++, x: cx, y: cy, a: (i / 8) * Math.PI * 2 + Math.random() * 0.5 }))]);
    setRipples((rs) => [...rs.slice(-4), nextId.current++]);

    if (Math.floor(after / GLOBAL_STEP) > Math.floor(before / GLOBAL_STEP)) confetti(cx, cy, `${after.toLocaleString("en-IN")} clicks from everyone`);
    else if (MY_MILESTONES.includes(myNext)) confetti(cx, cy, myNext === 1 ? "Your first click — welcome" : `${myNext} clicks from you`);
  };

  const shown = total ?? 0;
  const next = (Math.floor(shown / GLOBAL_STEP) + 1) * GLOBAL_STEP;
  const progress = (shown % GLOBAL_STEP) / GLOBAL_STEP;
  const digits = total === null ? "———" : total.toLocaleString("en-IN");

  return (
    <SpotCard className="flex flex-col justify-between gap-5 p-5">
      <div ref={card} className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
        {bits.map((b) => (
          <motion.span
            key={b.id}
            className="absolute left-0 top-0 rounded-[1px]"
            style={{ width: b.w, height: b.h, background: b.color }}
            initial={{ x: b.x, y: b.y, rotate: 0, opacity: 1 }}
            animate={{ x: b.x + b.dx, y: [b.y, b.y - b.up, b.y + 340], rotate: b.rot, opacity: [1, 1, 0] }}
            transition={{ duration: 1.6, delay: b.delay, ease: "easeOut", times: [0, 0.3, 1] }}
            onAnimationComplete={() => setBits((all) => all.filter((x) => x.id !== b.id))}
          />
        ))}
        {sparks.map((s) => (
          <motion.span
            key={s.id}
            className="absolute left-0 top-0 h-1.5 w-1.5 rounded-full bg-accent"
            initial={{ x: s.x, y: s.y, opacity: 1, scale: 1 }}
            animate={{ x: s.x + Math.cos(s.a) * 80, y: s.y + Math.sin(s.a) * 56 - 18, opacity: 0, scale: 0.3 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            onAnimationComplete={() => setSparks((all) => all.filter((x) => x.id !== s.id))}
          />
        ))}
        <AnimatePresence>
          {toast && (
            <motion.span
              key={toast}
              className="absolute left-1/2 top-4 -translate-x-1/2 whitespace-nowrap rounded-full bg-accent px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-on-accent"
              initial={{ y: -30, opacity: 0, scale: 0.8 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ type: "spring", stiffness: 400, damping: 22 }}
            >
              {toast}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <Kicker right={live === null ? "…" : !live ? "offline" : NAMESPACE.endsWith("-dev") ? "live · dev counter" : "global · live"}>Global clicker</Kicker>

      <div className="flex flex-col gap-1">
        <span className="relative h-[4.6rem] overflow-hidden font-display text-[4.4rem] leading-none tracking-[-0.04em] text-ctp-text tabular-nums">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={digits}
              className="absolute left-0 top-0"
              initial={{ y: "80%", opacity: 0, scale: 0.9 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: "-80%", opacity: 0 }}
              transition={{ type: "spring", stiffness: 460, damping: 28 }}
            >
              {digits}
            </motion.span>
          </AnimatePresence>
        </span>
        <span className="text-[13px] text-ctp-subtext0">
          clicks from everyone · <span className="text-accent">{mine}</span> yours
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <div className="h-1 overflow-hidden rounded-full bg-ctp-surface0">
          <motion.div
            className="h-full rounded-full bg-accent"
            animate={{ width: `${Math.max(progress, 0.02) * 100}%` }}
            transition={{ type: "spring", stiffness: 200, damping: 26 }}
          />
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ctp-subtext0">
          next milestone {next.toLocaleString("en-IN")} · {next - shown} to go
        </span>
      </div>

      <div className="relative grid place-items-center pt-1">
        {ripples.map((id) => (
          <motion.span
            key={id}
            aria-hidden
            className="pointer-events-none absolute h-16 w-full rounded-[18px] border-2 border-accent"
            initial={{ scale: 1, opacity: 0.7 }}
            animate={{ scale: 1.35, opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            onAnimationComplete={() => setRipples((rs) => rs.filter((x) => x !== id))}
          />
        ))}
        <motion.button
          type="button"
          onClick={click}
          data-cursor="press"
          whileHover={{ y: -2 }}
          whileTap={{ y: 6, scaleX: 1.03, scaleY: 0.94 }}
          transition={{ type: "spring", stiffness: 700, damping: 18 }}
          className="keycap relative z-10 flex h-16 w-full items-center justify-center gap-3 rounded-[18px] bg-accent font-mono text-[13px] uppercase tracking-[0.24em] text-on-accent"
        >
          <span className="text-xl leading-none">+1</span> Press
        </motion.button>
      </div>
    </SpotCard>
  );
}
