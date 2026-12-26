"use client";

import { useEffect, useState } from "react";

/** "Hello" around the world: the languages I speak first, then a tour, then home again. */
const GREETINGS: { w: string; lang: string }[] = [
  { w: "Hello", lang: "en" },
  { w: "నమస్కారం", lang: "te" },
  { w: "नमस्ते", lang: "hi" },
  { w: "નમસ્તે", lang: "gu" },
  { w: "வணக்கம்", lang: "ta" },
  { w: "Hola", lang: "es" },
  { w: "Bonjour", lang: "fr" },
  { w: "こんにちは", lang: "ja" },
];
const STEP_MS = 600; // one full pass stays under five seconds, then it rests on "Hello"

/** A small greeting beside the status pill. All words share one grid cell, so changing word never moves the layout. */
export default function Greeting() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (step >= GREETINGS.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => setStep(step + 1), STEP_MS);
    return () => window.clearTimeout(t);
  }, [step]);

  const shown = step % GREETINGS.length;
  return (
    <span aria-hidden className="inline-grid text-[17px] font-medium leading-snug text-[var(--accent)]">
      {GREETINGS.map((g, i) => (
        <span key={g.lang} lang={g.lang} className={`col-start-1 row-start-1 whitespace-nowrap ${i === shown ? (step ? "greet" : "") : "invisible"}`}>
          {g.w}
        </span>
      ))}
    </span>
  );
}
