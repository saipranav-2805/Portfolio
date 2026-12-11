"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { createContext, useContext, useEffect, useState } from "react";
import { onIntro } from "@/lib/intro";

gsap.registerPlugin(ScrollTrigger);

const LenisContext = createContext<Lenis | null>(null);
/** The Lenis instance while smooth scrolling is active; null once the page has fallen back to native scrolling. */
export const useLenis = () => useContext(LenisContext);

/**
 * Smooth inertia scrolling for the first pass through the page only. Once the visitor reaches the bottom,
 * every entrance has played, so Lenis is torn down and the page scrolls natively — quick to get back up,
 * nothing replays. Driven by GSAP's ticker so ScrollTrigger stays in lockstep while it runs.
 */
export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const l = new Lenis({ lerp: 0.1, wheelMultiplier: 1, touchMultiplier: 1.4 });
    const tick = (t: number) => l.raf(t * 1000);
    let alive = true;

    const teardown = () => {
      if (!alive) return;
      alive = false;
      gsap.ticker.remove(tick);
      l.destroy();
      setLenis(null);
      document.documentElement.dataset.scroll = "native";
      ScrollTrigger.refresh();
    };

    l.on("scroll", () => {
      ScrollTrigger.update();
      // reached the end once: hand scrolling back to the browser
      if (l.limit > 0 && l.scroll >= l.limit - 2) teardown();
    });

    // The preloader holds the page still until its curtain lifts.
    if (document.documentElement.classList.contains("is-loading")) l.stop();
    const off = onIntro(() => alive && l.start());

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- expose the instance once it exists
    setLenis(l);
    return () => {
      off();
      if (alive) {
        alive = false;
        gsap.ticker.remove(tick);
        l.destroy();
      }
    };
  }, []);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
