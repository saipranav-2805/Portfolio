"use client";

import { useSyncExternalStore } from "react";

// One shared 1-second ticker for every clock on the page (bento card, 3D room, drawers).
let now = 0;
const subs = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;

function subscribe(cb: () => void) {
  subs.add(cb);
  if (!timer) {
    now = Date.now();
    timer = setInterval(() => {
      now = Date.now();
      subs.forEach((s) => s());
    }, 1000);
  }
  return () => {
    subs.delete(cb);
    if (subs.size === 0 && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}

const getSnapshot = () => now || Date.now();
const getServerSnapshot = () => 0;

/** Returns the formatted time in a time zone, or "--:--:--" during SSR/hydration. */
export function useClock(timeZone = "Asia/Kolkata") {
  const t = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  if (!t) return { time: "--:--:--", date: "", ready: false };
  const d = new Date(t);
  const time = d.toLocaleTimeString("en-GB", { timeZone, hour12: false });
  const date = d.toLocaleDateString("en-US", { timeZone, weekday: "short", month: "short", day: "numeric" });
  return { time, date, ready: true };
}
