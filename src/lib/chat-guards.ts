import "server-only";

/** Far above what the chat window can send (8 messages of 1,500 characters), far below anything worth abusing. */
export const MAX_BODY_BYTES = 64 * 1024;

/** Reads a request body, giving up as soon as it passes `max` bytes. Returns null when it's too large. */
export async function readLimited(req: Request, max = MAX_BODY_BYTES): Promise<string | null> {
  if (Number(req.headers.get("content-length")) > max) return null;
  if (!req.body) return "";
  const reader = req.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let text = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.byteLength;
    if (size > max) {
      await reader.cancel().catch(() => {});
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
}

/** Aborts when `kick` hasn't been called for the given time, or when `parent` aborts. */
export function watchdog(parent: AbortSignal, firstMs: number) {
  const ctl = new AbortController();
  let timer = setTimeout(() => ctl.abort(), firstMs);
  return {
    signal: AbortSignal.any([parent, ctl.signal]),
    timedOut: () => ctl.signal.aborted,
    kick(ms: number) {
      clearTimeout(timer);
      timer = setTimeout(() => ctl.abort(), ms);
    },
    stop: () => clearTimeout(timer),
  };
}

export type ChatOutcome = "groq" | "fallback" | "offline" | "canned" | "limited" | "too_large" | "aborted" | "error";

/** One JSON line per request, searchable in Vercel's logs. Never the question, the answer or the visitor's IP. */
export function logChat(entry: { outcome: ChatOutcome; ms: number; firstWordMs?: number; reason?: string }) {
  const line = JSON.stringify({ event: "chat", ...entry });
  if (entry.outcome === "error" || entry.outcome === "fallback") console.error(line);
  else console.log(line);
}
