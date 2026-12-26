/**
 * Abacus (https://v2.jasoncameron.dev/abacus/) — a free, keyless counting API.
 * Counters live under a namespace; development and preview deployments use their own so testing never
 * inflates the real numbers. Limit: 30 requests / 10 s per visitor IP, so clicks are queued.
 */
const BASE = "https://abacus.jasoncameron.dev";
// Set NEXT_PUBLIC_ABACUS_NAMESPACE to your domain once deployed (e.g. "yourname.dev").
const ROOT = process.env.NEXT_PUBLIC_ABACUS_NAMESPACE || "pf-site-7c41e9";

/**
 * Only the live site touches the real numbers. Vercel says which kind of deployment this is (see next.config.ts);
 * without that, a production build opened on this computer still counts as a test.
 */
function isLiveSite() {
  const env = process.env.NEXT_PUBLIC_DEPLOY_ENV;
  if (env) return env === "production";
  if (process.env.NODE_ENV !== "production") return false;
  return typeof location === "undefined" || !/^(localhost|127\.0\.0\.1|\[::1\]|.*\.local)$/.test(location.hostname);
}
export const NAMESPACE = isLiveSite() ? ROOT : `${ROOT}-dev`;

const TIMEOUT_MS = 8_000;
const MAX_FAILURES = 5; // in a row, before unsent clicks are dropped

const url = (op: "get" | "hit" | "stream", key: string) => `${BASE}/${op}/${NAMESPACE}/${key}`;

async function read(res: Response) {
  if (res.status === 404) return 0; // a counter that has never been hit
  if (!res.ok) throw Object.assign(new Error(`abacus ${res.status}`), { status: res.status, retry: Number(res.headers.get("Retry-After")) || 0 });
  const { value } = (await res.json()) as { value: number };
  return value;
}

export const getCount = (key: string) => fetch(url("get", key), { cache: "no-store", signal: AbortSignal.timeout(TIMEOUT_MS) }).then(read);
export const hit = (key: string) => fetch(url("hit", key), { cache: "no-store", signal: AbortSignal.timeout(TIMEOUT_MS) }).then(read);

/** Live value via Server-Sent Events; falls back to polling if streams are unavailable. Returns a stop function. */
export function watch(key: string, onValue: (v: number) => void, pollMs = 10000) {
  let es: EventSource | null = null;
  let poll = 0;
  const startPolling = () => {
    if (poll) return;
    poll = window.setInterval(() => !document.hidden && getCount(key).then(onValue).catch(() => {}), pollMs);
  };
  if (typeof EventSource !== "undefined") {
    es = new EventSource(url("stream", key));
    es.onmessage = (e) => {
      try {
        const { value } = JSON.parse(e.data) as { value: number };
        if (Number.isFinite(value)) onValue(value);
      } catch {
        /* ignore keep-alives */
      }
    };
    es.onerror = () => {
      es?.close();
      es = null;
      startPolling();
    };
  } else startPolling();
  return () => {
    es?.close();
    window.clearInterval(poll);
  };
}

/**
 * Sends queued +1s one at a time, at most ~2.5 per second, backing off when Abacus says to.
 * `onSent` receives the counter's value after each accepted hit.
 */
export function createHitQueue(key: string, onSent: (v: number) => void, gapMs = 400) {
  let queued = 0;
  let running = false;
  const run = async () => {
    if (running) return;
    running = true;
    let failures = 0;
    while (queued > 0) {
      try {
        const v = await hit(key);
        queued--;
        failures = 0;
        onSent(v);
        await new Promise((r) => setTimeout(r, gapMs));
      } catch (e) {
        // timed out: it may well have been counted, so sending it again could count it twice
        if ((e as Error).name === "TimeoutError") queued--;
        if (++failures >= MAX_FAILURES) queued = 0;
        const retry = (e as { retry?: number }).retry;
        // rate-limited: wait as told; network error: try again shortly
        await new Promise((r) => setTimeout(r, retry && retry > 0 ? retry : 2500));
      }
    }
    running = false;
  };
  return {
    push() {
      queued = Math.min(queued + 1, 60); // a burst beyond this still animates but isn't sent
      void run();
    },
    get pending() {
      return queued;
    },
  };
}
