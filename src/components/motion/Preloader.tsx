"use client";

import { gsap } from "gsap";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePortal } from "@/components/portal/PortalProvider";
import { introStarted, startIntro } from "@/lib/intro";

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** "Hello" around the world, Apple-style: the languages I speak first, then a tour, then home again. */
const GREETINGS: { w: string; lang: string }[] = [
  { w: "Hello", lang: "en" },
  { w: "నమస్కారం", lang: "te" },
  { w: "नमस्ते", lang: "hi" },
  { w: "નમસ્તે", lang: "gu" },
  { w: "வணக்கம்", lang: "ta" },
  { w: "Hola", lang: "es" },
  { w: "Bonjour", lang: "fr" },
  { w: "Ciao", lang: "it" },
  { w: "Olá", lang: "pt" },
  { w: "Hallo", lang: "de" },
  { w: "こんにちは", lang: "ja" },
  { w: "안녕하세요", lang: "ko" },
  { w: "你好", lang: "zh" },
  { w: "مرحبا", lang: "ar" },
  { w: "Привет", lang: "ru" },
  { w: "Hello", lang: "en" },
];

/** Progress (0–100) → which greeting shows. The first "Hello" lingers; the rest flick past. */
function wordAt(p: number) {
  if (p < 16) return 0;
  if (p >= 97) return GREETINGS.length - 1;
  return 1 + Math.floor(((p - 16) / (97 - 16)) * (GREETINGS.length - 2));
}

/** Resolves when the page has loaded and fonts are ready (capped so a slow asset never traps visitors). */
function pageReady(cap = 3500) {
  const load = new Promise<void>((r) => (document.readyState === "complete" ? r() : window.addEventListener("load", () => r(), { once: true })));
  const fonts = document.fonts?.ready.then(() => undefined) ?? Promise.resolve();
  return Promise.race([Promise.all([load, fonts]), new Promise((r) => setTimeout(r, cap))]);
}

/**
 * Gateway on every full page load: greetings cycle in the middle, a percentage counts up bottom-right,
 * and a colour bar fills along the bottom. Then the curtain lifts with a curved edge and the intro starts.
 */
export default function Preloader() {
  const { arrive } = usePortal();
  const [done, setDone] = useState(false);
  const [idx, setIdx] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const curve = useRef<SVGPathElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useIso(() => {
    // Arrived back through the 3D-room portal, or a client-side navigation after the intro already ran.
    if (arrive() || introStarted()) {
      setDone(true);
      const t = window.setTimeout(startIntro, introStarted() ? 0 : 850);
      return () => window.clearTimeout(t);
    }

    const html = document.documentElement;
    html.classList.add("is-loading");
    window.scrollTo(0, 0);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const p = { v: 0 };
    let last = -1;
    const render = () => {
      const v = Math.round(p.v);
      if (num.current) num.current.textContent = String(v);
      if (bar.current) bar.current.style.transform = `scaleX(${p.v / 100})`;
      const w = wordAt(p.v);
      if (w !== last) {
        last = w;
        setIdx(w);
      }
    };

    let tl: gsap.core.Timeline | null = null;
    let live = true;
    const ready = pageReady();

    const exit = () => {
      if (!live) return;
      tl = gsap
        .timeline({ onComplete: () => setDone(true) })
        .to(p, { v: 100, duration: 0.35, ease: "power2.out", onUpdate: render })
        .to(inner.current, { autoAlpha: 0, y: -24, duration: 0.35, ease: "power2.in" }, "+=0.12")
        .to(root.current, { yPercent: -100, duration: 0.95, ease: "power3.inOut" }, "-=0.05")
        .to(curve.current, { attr: { d: "M0 0 L100 0 Q50 0 0 0 Z" }, duration: 0.95, ease: "power3.inOut" }, "<")
        .call(startIntro, undefined, "<0.4");
    };

    if (reduced) {
      p.v = 100;
      render();
      ready.then(() => {
        if (!live) return;
        gsap.to(root.current, {
          autoAlpha: 0,
          duration: 0.3,
          onComplete: () => {
            startIntro();
            setDone(true);
          },
        });
      });
    } else {
      // Count to 92 over ~2.2s while the greetings run, then wait for the page before finishing.
      tl = gsap.timeline().to(p, { v: 92, duration: 2.2, ease: "power1.inOut", onUpdate: render });
      Promise.all([ready, new Promise((r) => tl!.eventCallback("onComplete", r))]).then(exit);
    }

    return () => {
      live = false;
      tl?.kill();
      html.classList.remove("is-loading");
    };
  }, []);

  if (done) return null;
  const g = GREETINGS[idx];

  return (
    <div ref={root} role="status" aria-label="Loading" className="fixed inset-0 z-[100] bg-[var(--ctp-crust)] will-change-transform">
      <div ref={inner} className="absolute inset-0">
        <div className="absolute inset-0 grid place-items-center">
          <p key={idx} lang={g.lang} className="greet flex items-center gap-[0.35em] text-[clamp(2.2rem,5.5vw,4.5rem)] font-medium tracking-[-0.02em] text-[var(--ctp-text)]">
            <span aria-hidden className="inline-block h-[0.22em] w-[0.22em] rounded-full bg-[var(--accent)]" />
            {g.w}
          </p>
        </div>
        <span
          aria-hidden
          className="absolute bottom-[clamp(18px,3vh,34px)] right-[var(--gutter)] font-semibold leading-[0.8] tracking-[-0.05em] text-[var(--ctp-text)] tabular-nums text-[clamp(3.6rem,9vw,8rem)]"
        >
          <span ref={num}>0</span>
          <span className="text-[0.55em] text-[var(--accent)]">%</span>
        </span>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-[3px] overflow-hidden bg-[color-mix(in_srgb,var(--ctp-text)_8%,transparent)]">
        <div
          ref={bar}
          className="h-full origin-left"
          style={{
            transform: "scaleX(0)",
            background: "linear-gradient(90deg, var(--accent), var(--ctp-pink), var(--ctp-mauve), var(--ctp-blue), var(--ctp-teal), var(--ctp-green))",
          }}
        />
      </div>
      {/* curved trailing edge that flattens as the curtain lifts */}
      <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute left-0 top-full h-[14vh] w-full">
        <path ref={curve} d="M0 0 L100 0 Q50 100 0 0 Z" fill="var(--ctp-crust)" />
      </svg>
    </div>
  );
}
