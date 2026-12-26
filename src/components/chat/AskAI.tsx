"use client";

import { Sparkles } from "lucide-react";
import { warmChatPanel } from "./loadChatPanel";

const hair = "border-[color-mix(in_srgb,var(--ctp-text)_12%,transparent)]";
const STYLES = {
  /** Mono label beside section titles. */
  chip: `border ${hair} px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-ctp-subtext0`,
  /** Matches the project link pills. */
  pill: `border ${hair} px-4 py-2 text-sm text-ctp-text`,
  /** Matches the glass icon buttons in the Snapshot. */
  glass: "glass h-9 px-3.5 text-[13px] text-ctp-subtext1",
};

/** Opens "Chat with Pranav AI" and asks `q` for the visitor; without `q` it opens on the one-click starter questions. */
export default function AskAI({ q, label = "Ask AI about this", variant = "chip" }: { q?: string; label?: string; variant?: keyof typeof STYLES }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new CustomEvent("chat:open", { detail: { q } }))}
      onPointerEnter={warmChatPanel}
      onFocus={warmChatPanel}
      title={q ? `Ask Pranav AI: “${q}”` : "Ask Pranav AI"}
      className={`group inline-flex shrink-0 items-center gap-2 rounded-full pointer-coarse:min-h-10 transition-colors hover:border-accent hover:text-accent ${STYLES[variant]}`}
    >
      <Sparkles size={variant === "chip" ? 12 : 14} className="text-accent transition-transform duration-500 group-hover:rotate-90" />
      {label}
    </button>
  );
}
