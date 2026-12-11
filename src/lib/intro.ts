/**
 * One "intro" per full page load: the preloader starts it when its curtain lifts, and anything that
 * wants an entrance (hero, navbar, chat pill) waits for it. Module state survives client-side navigation,
 * so a page mounted later plays its entrance straight away.
 */
let started = false;

export const introStarted = () => started;

export function startIntro() {
  if (started) return;
  started = true;
  document.documentElement.classList.remove("is-loading");
  window.dispatchEvent(new Event("intro:start"));
  window.dispatchEvent(new Event("ink:sweep"));
}

/** Runs `cb` once the intro has started (immediately if it already has). Returns an unsubscribe. */
export function onIntro(cb: () => void) {
  if (started) {
    cb();
    return () => {};
  }
  window.addEventListener("intro:start", cb, { once: true });
  return () => window.removeEventListener("intro:start", cb);
}
