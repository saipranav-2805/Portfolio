"use client";

import { useSyncExternalStore } from "react";
import type { StationId } from "./stations";

/** Tiny shared store so the WebGL scene and the HTML HUD read the same state without prop drilling. */
export type RoomState = {
  focused: StationId | null;
  hovered: StationId | null;
  sound: boolean;
  /** "high" = full post FX; "low" = no DOF/outline/shadows, dpr 1. */
  tier: "high" | "low";
  /** Set when the frame rate stays poor even on the low tier. */
  slow: boolean;
  ready: boolean;
  /** Bumped by "corner" clicks so the props can react (strum / bounce). */
  strum: number;
  bounce: number;
};

let state: RoomState = { focused: null, hovered: null, sound: false, tier: "high", slow: false, ready: false, strum: 0, bounce: 0 };
const listeners = new Set<() => void>();

export const roomStore = {
  get: () => state,
  set(patch: Partial<RoomState> | ((s: RoomState) => Partial<RoomState>)) {
    const next = typeof patch === "function" ? patch(state) : patch;
    state = { ...state, ...next };
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
  reset() {
    state = { ...state, focused: null, hovered: null, ready: false, slow: false };
  },
};

export function useRoom<T>(select: (s: RoomState) => T): T {
  return useSyncExternalStore(
    roomStore.subscribe,
    () => select(state),
    () => select(state)
  );
}
