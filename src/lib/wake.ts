"use client";

import { useSyncExternalStore } from "react";
import { projects } from "@/data/profile";

/**
 * The live demos run on Render's free tier, which spins a backend down after ~15 idle minutes
 * and takes ~20–30 s to boot it again. So the moment a visitor lands, each backend's health URL
 * is pinged quietly; by the time a recruiter scrolls to Work and clicks "Live demo" it's usually warm.
 * The cards read the status to show "Waking backend…" instead of letting a cold start look broken.
 *
 * Opaque no-cors GETs: no CORS setup needed on the backends, and nothing is read from the response;
 * the request settling is the signal that the server answered. If it is refused, /api/wake checks from our server.
 */
export type WakeStatus = "idle" | "waking" | "ready" | "unreachable";

const WARM_MS = 10 * 60 * 1000; // a backend that answered within 10 minutes is still up
const TIMEOUT_MS = 75 * 1000;
const key = (index: string) => `sp-warm:${index}`;

const state = new Map<string, WakeStatus>(projects.filter((p) => p.wake).map((p) => [p.index, "idle"]));
const listeners = new Set<() => void>();
const set = (index: string, s: WakeStatus) => {
  state.set(index, s);
  listeners.forEach((l) => l());
};

function recentlyWarm(index: string) {
  try {
    const t = Number(sessionStorage.getItem(key(index)));
    return t > 0 && Date.now() - t < WARM_MS;
  } catch {
    return false;
  }
}

async function ping(index: string, url: string) {
  if (recentlyWarm(index)) return set(index, "ready");
  set(index, "waking");
  const ctl = new AbortController();
  const timer = window.setTimeout(() => ctl.abort(), TIMEOUT_MS);
  try {
    try {
      await fetch(url, { mode: "no-cors", cache: "no-store", signal: ctl.signal, credentials: "omit", referrerPolicy: "no-referrer" });
    } catch (e) {
      // The server may be up but refuse requests from other sites, so ask our own server to check before calling it down.
      const res = await fetch(`/api/wake?project=${index}`, { cache: "no-store", signal: ctl.signal });
      if (!(await res.json()).ok) throw e;
    }
    try {
      sessionStorage.setItem(key(index), String(Date.now()));
    } catch {}
    set(index, "ready");
  } catch {
    set(index, "unreachable");
  } finally {
    window.clearTimeout(timer);
  }
}

let started = false;
/** Wake every demo backend once per page load (skipped for ones that answered in the last 10 minutes). */
export function wakeBackends() {
  if (started || typeof window === "undefined") return;
  started = true;
  for (const p of projects) if (p.wake) void ping(p.index, p.wake);
}

/** Retry one backend (e.g. after "unreachable"). */
export function wakeOne(index: string) {
  const p = projects.find((x) => x.index === index);
  if (p?.wake && state.get(index) !== "waking") void ping(index, p.wake);
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useWakeStatus(index: string): WakeStatus {
  return useSyncExternalStore(
    subscribe,
    () => state.get(index) ?? "ready",
    () => "idle",
  );
}
