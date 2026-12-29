"use client";

import { gsap } from "gsap";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef } from "react";

type Origin = { x: number; y: number };
type PortalApi = {
  /** Floods the screen with ink from `origin`, then navigates to `href`. */
  go: (href: string, origin?: Origin, label?: string) => void;
  /** Called by a page on mount. Opens the iris if we arrived through the portal; returns true if so. */
  arrive: () => boolean;
  prefetch: (href: string) => void;
};

const PortalContext = createContext<PortalApi>({ go: () => {}, arrive: () => false, prefetch: () => {} });
export const usePortal = () => useContext(PortalContext);

export default function PortalProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const overlay = useRef<HTMLDivElement>(null);
  const ink = useRef<HTMLDivElement>(null);
  const dark = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLSpanElement>(null);
  const meta = useRef<HTMLSpanElement>(null);
  const covered = useRef(false);
  const busy = useRef(false);
  const fallback = useRef<number | null>(null);

  const reveal = useCallback(() => {
    const el = overlay.current;
    if (!el || !covered.current) return false;
    covered.current = false;
    if (fallback.current) window.clearTimeout(fallback.current);
    const r = Math.hypot(window.innerWidth, window.innerHeight);
    gsap
      .timeline({
        onComplete: () => {
          gsap.set(el, { autoAlpha: 0, pointerEvents: "none", "--r": "0px" });
          gsap.set([ink.current, dark.current], { clipPath: "circle(0px at 50% 50%)" });
          busy.current = false;
        },
      })
      .to([title.current, meta.current], { yPercent: -110, duration: 0.5, ease: "power3.in", stagger: 0.05 })
      .fromTo(el, { "--r": "0px" }, { "--r": `${r * 0.6}px`, duration: 1.05, ease: "expo.inOut" }, "-=0.1");
    return true;
  }, []);

  const go = useCallback(
    (href: string, origin?: Origin, label = "the room") => {
      const el = overlay.current;
      if (!el || busy.current) return;
      busy.current = true;
      router.prefetch(href);
      const o = origin ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 };
      window.dispatchEvent(new CustomEvent("ink:burst", { detail: o }));
      if (title.current) title.current.textContent = label;
      const r = Math.hypot(Math.max(o.x, window.innerWidth - o.x), Math.max(o.y, window.innerHeight - o.y)) + 40;
      const at = `at ${o.x}px ${o.y}px`;
      gsap.set(el, { autoAlpha: 1, pointerEvents: "auto", "--r": "0px" });
      gsap.set([title.current, meta.current], { yPercent: 110 });
      gsap
        .timeline({
          onComplete: () => {
            covered.current = true;
            router.push(href);
            // If the destination never calls arrive(), don't leave the screen covered.
            fallback.current = window.setTimeout(reveal, 4000);
          },
        })
        .fromTo(ink.current, { clipPath: `circle(0px ${at})` }, { clipPath: `circle(${r}px ${at})`, duration: 0.95, ease: "expo.inOut" })
        .fromTo(dark.current, { clipPath: `circle(0px ${at})` }, { clipPath: `circle(${r}px ${at})`, duration: 0.9, ease: "expo.inOut" }, 0.2)
        .to([title.current, meta.current], { yPercent: 0, duration: 0.7, ease: "expo.out", stagger: 0.06 }, 0.75)
        .to({}, { duration: 0.15 });
    },
    [router, reveal]
  );

  const arrive = useCallback(() => {
    if (!covered.current) return false;
    requestAnimationFrame(() => requestAnimationFrame(reveal));
    return true;
  }, [reveal]);

  const prefetch = useCallback((href: string) => router.prefetch(href), [router]);

  useEffect(() => () => {
    if (fallback.current) window.clearTimeout(fallback.current);
  }, []);

  return (
    <PortalContext.Provider value={{ go, arrive, prefetch }}>
      {children}
      <div ref={overlay} aria-hidden className="portal-overlay pointer-events-none invisible fixed inset-0 z-[110] opacity-0">
        <div ref={ink} className="absolute inset-0 bg-[var(--accent)]" style={{ clipPath: "circle(0px at 50% 50%)" }} />
        <div
          ref={dark}
          className="absolute inset-0 flex flex-col items-center justify-center gap-6 bg-[var(--ctp-crust)]"
          style={{ clipPath: "circle(0px at 50% 50%)" }}
        >
          <span className="block overflow-hidden pb-[0.08em]">
            <span ref={title} className="block font-display text-[clamp(3.5rem,13vw,12rem)] italic leading-[0.9] tracking-[-0.03em] text-[var(--ctp-text)]">
              the room
            </span>
          </span>
          <span className="block overflow-hidden">
            <span ref={meta} className="block font-mono text-[11px] uppercase tracking-[0.3em] text-[var(--accent)]">
              [ stepping through ]
            </span>
          </span>
        </div>
      </div>
    </PortalContext.Provider>
  );
}
