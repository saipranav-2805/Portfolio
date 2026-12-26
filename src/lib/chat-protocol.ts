/** Wire format for /api/chat: one JSON object per line (NDJSON). */

export type ChatAction =
  | { kind: "project"; index: string; label: string }
  | { kind: "resume" }
  | { kind: "email" };

export type ChatEvent =
  | { t: "meta"; mode: "groq" | "local"; sources: string[]; actions: ChatAction[]; followUps: string[] }
  | { t: "delta"; v: string }
  /** The live answer broke off: clear what was shown so far, a full replacement follows. */
  | { t: "reset" }
  | { t: "error"; v: string }
  | { t: "done" };
