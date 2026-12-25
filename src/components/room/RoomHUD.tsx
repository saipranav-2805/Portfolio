"use client";

import { AnimatePresence, m as motion } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useState } from "react";
import { usePortal } from "@/components/portal/PortalProvider";
import Magnetic from "@/components/ui/Magnetic";
import { roomAudio } from "./audio";
import { roomStore, useRoom } from "./store";
import { STATIONS } from "./stations";

const hair = "border-[color-mix(in_srgb,var(--ctp-text)_10%,transparent)]";

/** "Exit 3D": back to the regular site (résumé, projects, contact) in one click, through the portal. */
export function MinimalSwitch() {
  const { go } = usePortal();
  return (
    <Magnetic strength={0.3}>
      <button
        type="button"
        data-cursor="exit"
        aria-label="Exit 3D and return to the main site"
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          go("/", { x: r.left + r.width / 2, y: r.top + r.height / 2 }, "minimal");
        }}
        className="glass flex items-center gap-3 rounded-full py-1.5 pl-4 pr-1.5 text-sm text-ctp-text"
      >
        Exit 3D
        <span className="relative h-6 w-11 rounded-full bg-ctp-surface1">
          <motion.span layout className="absolute left-1 top-1 h-4 w-4 rounded-full bg-accent" />
        </span>
      </button>
    </Magnetic>
  );
}

export default function RoomHUD() {
  const { focused, hovered, sound, slow, ready } = useRoom((s) => s);
  const { go } = usePortal();
  const [touched, setTouched] = useState(false);
  const [dismissedSlow, setDismissedSlow] = useState(false);

  // sound on/off
  useEffect(() => {
    if (sound) roomAudio.enable();
    else roomAudio.disable();
  }, [sound]);

  // a soft blip whenever the camera moves to (or away from) a station
  useEffect(() => {
    roomAudio.blip(!!focused);
  }, [focused]);
  // hide the first-visit hint after the first station visit
  useEffect(() => roomStore.subscribe(() => roomStore.get().focused && setTouched(true)), []);

  // keyboard: Esc steps back, arrows walk between stations, 1–6 jump
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.("input, textarea")) return;
      const s = roomStore.get();
      const i = STATIONS.findIndex((x) => x.id === s.focused);
      if (e.key === "Escape") roomStore.set({ focused: null });
      else if (e.key === "ArrowRight" && s.focused) roomStore.set({ focused: STATIONS[(i + 1) % STATIONS.length].id });
      else if (e.key === "ArrowLeft" && s.focused) roomStore.set({ focused: STATIONS[(i - 1 + STATIONS.length) % STATIONS.length].id });
      else if (/^[1-6]$/.test(e.key)) roomStore.set({ focused: STATIONS[Number(e.key) - 1].id });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    // above the station panel (z-30), so "Exit 3D" is never covered
    <div className="pointer-events-none fixed inset-0 z-[35] flex flex-col justify-between p-[var(--gutter)]">
      {/* top bar */}
      <motion.div
        className="pointer-events-auto relative flex items-start justify-between gap-4"
        initial={{ opacity: 0, y: -16 }}
        animate={ready ? { opacity: 1, y: 0 } : {}}
        transition={{ delay: 0.6, type: "spring", stiffness: 200, damping: 26 }}
      >
        <div className={`flex flex-col gap-1.5 transition-opacity duration-300 ${focused ? "max-[899px]:opacity-0" : ""}`}>
          <span className="font-display text-[1.6rem] italic leading-none text-ctp-text">sp.</span>
          <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-ctp-subtext0">/room · the studio, late</span>
        </div>
        {/* Exit 3D never hides: getting back to the résumé is always one click. Sound steps aside on narrow screens while a panel is open. */}
        <div
          className={`flex items-center gap-2 transition-[margin] duration-300 ${
            focused ? "min-[900px]:mr-[min(460px,36vw)] max-[899px]:absolute max-[899px]:left-0 max-[899px]:top-0" : ""
          }`}
        >
          <button
            type="button"
            onClick={() => roomStore.set((s) => ({ sound: !s.sound }))}
            aria-pressed={sound}
            aria-label={sound ? "Turn sound off" : "Turn sound on"}
            className={`glass flex h-10 items-center gap-2 rounded-full px-4 text-[13px] text-ctp-subtext1 transition-[color,opacity] hover:text-accent ${focused ? "max-[899px]:pointer-events-none max-[899px]:opacity-0" : ""}`}
          >
            {sound ? <Volume2 size={15} className="text-accent" /> : <VolumeX size={15} />}
            {sound ? "Sound on" : "Sound off"}
          </button>
          <MinimalSwitch />
        </div>
      </motion.div>

      {/* bottom: station index + hint */}
      <motion.div
        className="flex items-end justify-between gap-6"
        initial={{ opacity: 0, y: 16 }}
        animate={ready ? { opacity: 1, y: 0 } : {}}
        transition={{ delay: 0.8, type: "spring", stiffness: 200, damping: 26 }}
      >
        <nav aria-label="Room stations" className="pointer-events-auto">
          <ol className="flex flex-col gap-0.5">
            {STATIONS.map((s, i) => {
              const on = focused === s.id || hovered === s.id;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => roomStore.set({ focused: s.id })}
                    onPointerEnter={() => roomStore.set({ hovered: s.id })}
                    onPointerLeave={() => roomStore.get().hovered === s.id && roomStore.set({ hovered: null })}
                    aria-current={focused === s.id}
                    className="group flex items-baseline gap-3 py-0.5 text-left"
                  >
                    <span className={`font-mono text-[10px] transition-colors ${on ? "text-accent" : "text-ctp-overlay0"}`}>0{i + 1}</span>
                    <span className={`text-[14px] transition-all duration-300 ${on ? "translate-x-1 text-ctp-text" : "text-ctp-subtext0 group-hover:text-ctp-text"}`}>{s.label}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
        <AnimatePresence>
          {!touched && !focused && (
            <motion.p
              key="hint"
              exit={{ opacity: 0, y: 8 }}
              className="hidden max-w-[22ch] text-right font-mono text-[10px] uppercase leading-relaxed tracking-[0.2em] text-ctp-subtext0 sm:block"
            >
              Click anything that glows · Esc steps back · keys 1–6 jump
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>

      {/* slow-device suggestion */}
      <AnimatePresence>
        {slow && !dismissedSlow && (
          <motion.div
            key="slow"
            role="status"
            className={`glass glass-solid pointer-events-auto fixed bottom-6 left-1/2 flex w-[min(520px,calc(100vw-32px))] -translate-x-1/2 items-center gap-4 rounded-2xl border ${hair} p-4`}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
          >
            <p className="flex-1 text-[13.5px] leading-snug text-ctp-subtext1">
              The room is running slowly on this device. The 2D site has all the same content, and it&apos;s much lighter.
            </p>
            <button type="button" onClick={() => go("/", undefined, "minimal")} className="shrink-0 rounded-full bg-accent px-4 py-2 text-[13px] font-medium text-on-accent">
              Switch to 2D
            </button>
            <button type="button" onClick={() => setDismissedSlow(true)} className="shrink-0 text-[13px] text-ctp-overlay1 hover:text-ctp-text">
              Stay
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
