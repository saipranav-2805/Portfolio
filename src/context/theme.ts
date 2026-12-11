"use client";

import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { accentFor,
  type Accent,
  type Flavor,
  DEFAULT_ACCENT,
  DEFAULT_FLAVOR,
  PALETTES,
  STORAGE_KEY,
  isAccent,
  isFlavor,
} from "@/lib/catppuccin";

export type ThemeState = { flavor: Flavor; accent: Accent; bgEffect: boolean };

const SERVER_STATE: ThemeState = {
  flavor: DEFAULT_FLAVOR,
  accent: DEFAULT_ACCENT,
  bgEffect: true,
};

let state: ThemeState | null = null;
const listeners = new Set<() => void>();

/** The inline <head> script has already applied the saved theme to <html>; read it back. */
function readFromDocument(): ThemeState {
  const d = document.documentElement.dataset;
  return {
    flavor: isFlavor(d.flavor) ? d.flavor : DEFAULT_FLAVOR,
    accent: isAccent(d.accent) ? d.accent : DEFAULT_ACCENT,
    bgEffect: d.bg !== "off",
  };
}

function getSnapshot(): ThemeState {
  if (!state) state = readFromDocument();
  return state;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

// Where the visitor last pressed, so a theme change can spread out from their click.
const press = { x: 0, y: 0 };
if (typeof window !== "undefined") {
  window.addEventListener(
    "pointerdown",
    (e) => {
      press.x = e.clientX;
      press.y = e.clientY;
    },
    { capture: true, passive: true }
  );
}

function apply(next: ThemeState) {
  state = next;
  const d = document.documentElement;
  d.dataset.flavor = next.flavor;
  d.dataset.accent = next.accent;
  d.dataset.bg = next.bgEffect ? "on" : "off";
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable: theme still applies for this visit */
  }
  listeners.forEach((l) => l());
}

/**
 * Colour changes run through a View Transition: the old page is snapshotted and the new palette
 * spreads out in a soft circle from the click, so every surface (CSS, canvas, WebGL) changes in one smooth move.
 */
export function setTheme(patch: Partial<ThemeState>) {
  const prev = getSnapshot();
  const next = { ...prev, ...patch };
  const recolour = next.flavor !== prev.flavor || next.accent !== prev.accent;
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!recolour || !doc.startViewTransition || reduced) return apply(next);

  const { x, y } = press.x || press.y ? press : { x: innerWidth / 2, y: innerHeight / 2 };
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const vt = doc.startViewTransition(() => flushSync(() => apply(next)));
  vt.ready
    .then(() =>
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 700, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" }
      )
    )
    .catch(() => {});
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, () => SERVER_STATE);
  const palette = PALETTES[theme.flavor];
  return {
    ...theme,
    palette,
    accentHex: accentFor(theme.flavor, theme.accent),
    isLight: theme.flavor === "latte",
    setFlavor: (flavor: Flavor) => setTheme({ flavor }),
    setAccent: (accent: Accent) => setTheme({ accent }),
    setBgEffect: (bgEffect: boolean) => setTheme({ bgEffect }),
  };
}
