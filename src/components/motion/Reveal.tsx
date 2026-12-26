"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useLayoutEffect, useRef } from "react";

gsap.registerPlugin(ScrollTrigger);
const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Scroll choreography for any section. Mark descendants with:
 *   data-r="mask"  – slides up out of an overflow-hidden parent
 *   data-r="rise"  – lifts and fades in (transform + opacity only, so it stays smooth)
 *   data-r="line"  – draws in from the left (hairlines)
 * Elements entering together are staggered. Anything already on screen when the page loads is left alone:
 * hiding it just to fade it back in would make the page flicker.
 */
export default function Reveal({ children, className, as: Tag = "div", id }: { children: React.ReactNode; className?: string; as?: "div" | "section" | "footer"; id?: string }) {
  const ref = useRef<HTMLElement>(null);

  useIso(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      const below = (sel: string) => gsap.utils.toArray<HTMLElement>(sel).filter((el) => el.getBoundingClientRect().top > window.innerHeight * 0.9);
      const mask = below('[data-r="mask"]');
      const rise = below('[data-r="rise"]');
      const line = below('[data-r="line"]');
      // only touch lists that exist: gsap warns on empty targets
      if (mask.length) gsap.set(mask, { yPercent: 110 });
      if (rise.length) gsap.set(rise, { autoAlpha: 0, y: 28 });
      if (line.length) gsap.set(line, { scaleX: 0, transformOrigin: "0% 50%" });
      const batch = (els: HTMLElement[], to: gsap.TweenVars) =>
        els.length &&
        ScrollTrigger.batch(els, { start: "top 90%", once: true, onEnter: (b) => gsap.to(b, { ...to, stagger: 0.07, overwrite: true }) });
      batch(mask, { yPercent: 0, duration: 1, ease: "expo.out" });
      batch(rise, { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out" });
      batch(line, { scaleX: 1, duration: 1.4, ease: "expo.inOut" });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <Tag ref={ref as never} id={id} className={className}>
      {children}
    </Tag>
  );
}
