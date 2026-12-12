"use client";

import { RotateCw } from "lucide-react";
import { useWakeStatus, wakeOne } from "@/lib/wake";

/**
 * One line under a project's buttons saying whether its free-tier backend is awake, so a
 * recruiter who clicks "Live demo" during a cold start knows to wait instead of assuming it's broken.
 */
export default function DemoStatus({ index, className = "" }: { index: string; className?: string }) {
  const s = useWakeStatus(index);
  const tone =
    s === "ready" ? "bg-[var(--ctp-green)]" : s === "unreachable" ? "bg-[var(--ctp-red)]" : "bg-[var(--ctp-yellow)] animate-pulse";
  return (
    <p role="status" aria-live="polite" className={`flex items-center gap-2 font-mono text-[11px] text-ctp-subtext0 ${className}`}>
      <span aria-hidden className={`h-1.5 w-1.5 shrink-0 rounded-full ${tone}`} />
      {s === "ready" && "Backend awake · demo loads instantly"}
      {(s === "waking" || s === "idle") && "Waking backend (~20–30s)… the demo still opens, it may take a moment"}
      {s === "unreachable" && (
        <>
          Backend didn&apos;t answer.
          <button type="button" onClick={() => wakeOne(index)} className="inline-flex items-center gap-1 text-accent underline-offset-4 hover:underline">
            <RotateCw size={11} /> Try again
          </button>
        </>
      )}
    </p>
  );
}
