"use client";

import { AnimatePresence, motion, useDragControls } from "framer-motion";
import { ArrowUp, ArrowUpRight, Check, Copy, CornerDownRight, Download, Mail, RotateCcw, Sparkles, Square, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useLenis } from "@/components/motion/SmoothScroll";
import { Markdown } from "@/components/ui/Markdown";
import { EMAIL, RESUME_URL } from "@/data/profile";
import type { ChatAction, ChatEvent } from "@/lib/chat-protocol";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: string[];
  actions?: ChatAction[];
  followUps?: string[];
  streaming?: boolean;
  error?: boolean;
};

const STORE_KEY = "sp-chat-v1";
/** One-click recruiter prompts (same list as the server's persona STARTERS). */
const STARTERS = [
  "Summarize Sai's backend & AI stack",
  "Walk through HireLens's architecture",
  "Why is he a fit for SWE / AI roles?",
  "Confirm graduation date & availability",
];
const hair = "border-[color-mix(in_srgb,var(--ctp-text)_10%,transparent)]";
const spring = { type: "spring", stiffness: 280, damping: 32 } as const;

/* ── small hooks ─────────────────────────────────────────────────────── */

const DESKTOP = "(min-width: 640px)";
const subscribeDesktop = (cb: () => void) => {
  const mq = window.matchMedia(DESKTOP);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const useIsDesktop = () =>
  useSyncExternalStore(subscribeDesktop, () => window.matchMedia(DESKTOP).matches, () => true);

/** The pill waits for the hero intro so it doesn't compete with the preloader. */
function useReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!document.documentElement.classList.contains("is-loading")) {
      const t = window.setTimeout(() => setReady(true), 900);
      return () => window.clearTimeout(t);
    }
    let t = 0;
    const on = () => (t = window.setTimeout(() => setReady(true), 1800));
    window.addEventListener("intro:start", on, { once: true });
    const fallback = window.setTimeout(() => setReady(true), 6000);
    return () => {
      window.removeEventListener("intro:start", on);
      window.clearTimeout(t);
      window.clearTimeout(fallback);
    };
  }, []);
  return ready;
}

/** On the home page the hero's "Enter the 3D room" disc owns the bottom-right corner, so wait until it's gone. */
function useClearOfHero() {
  const [clear, setClear] = useState(false);
  useEffect(() => {
    const check = () => setClear(!document.getElementById("top") || window.scrollY > window.innerHeight * 0.4);
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);
  return clear;
}

const uid = () => Math.random().toString(36).slice(2, 10);

/* ── pieces ──────────────────────────────────────────────────────────── */

function Thinking() {
  return (
    <span className="flex h-6 items-center gap-1.5" aria-label="Thinking">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-1.5 w-1.5 rounded-full bg-accent"
          animate={{ y: [0, -5, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.14, ease: "easeInOut" }}
        />
      ))}
    </span>
  );
}

function IconBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`grid h-9 w-9 place-items-center rounded-full border ${hair} text-ctp-subtext0 transition-colors hover:border-accent hover:text-accent`}
    >
      {children}
    </button>
  );
}

function ActionChip({ a, onRun, copied }: { a: ChatAction; onRun: (a: ChatAction) => void; copied: boolean }) {
  const cls = `inline-flex items-center gap-1.5 rounded-full border ${hair} bg-ctp-base/40 px-3 py-1.5 font-mono text-[11px] text-ctp-subtext1 transition-colors hover:border-accent hover:text-accent`;
  if (a.kind === "resume")
    return (
      <a href={RESUME_URL} download="Sai-Pranav-Yellaram-Resume.pdf" className={cls}>
        <Download size={12} /> Download résumé
      </a>
    );
  if (a.kind === "email")
    return (
      <span className="inline-flex items-center gap-1">
        <a href={`mailto:${EMAIL}`} className={cls}>
          <Mail size={12} /> {EMAIL}
        </a>
        <button type="button" aria-label={copied ? "Email copied" : "Copy email address"} title="Copy email" className={`${cls} !px-2`} onClick={() => onRun(a)}>
          {copied ? <Check size={12} /> : <Copy size={12} />}
        </button>
      </span>
    );
  return (
    <button type="button" className={cls} onClick={() => onRun(a)}>
      <ArrowUpRight size={12} /> Open {a.index} · {a.label}
    </button>
  );
}

/* ── main ────────────────────────────────────────────────────────────── */

/** "Chat with Pranav AI": floating pill → streaming side drawer (bottom sheet on mobile). */
export default function ChatDock() {
  const ready = useReady();
  const clearOfHero = useClearOfHero();
  const desktop = useIsDesktop();
  const lenis = useLenis();
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"groq" | "local" | null>(null);
  const [copied, setCopied] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const stick = useRef(true);
  const field = useRef<HTMLTextAreaElement>(null);
  const pill = useRef<HTMLButtonElement>(null);
  const dragControls = useDragControls();
  const startDrag = (e: React.PointerEvent) => {
    if (!desktop && !(e.target as HTMLElement).closest("button")) dragControls.start(e);
  };

  /* restore / persist the conversation for this tab */
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE_KEY) ?? "null");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restore once from sessionStorage on mount
      if (Array.isArray(saved?.messages)) setMessages(saved.messages);
      if (saved?.mode) setMode(saved.mode);
    } catch {
      /* ignore */
    }
  }, []);
  useEffect(() => {
    if (busy) return;
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify({ messages: messages.slice(-30), mode }));
    } catch {
      /* ignore */
    }
  }, [messages, mode, busy]);

  const close = useCallback(() => setOpen(false), []);

  /* open/close side effects: freeze page scroll, focus management, Esc */
  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    const t = window.setTimeout(() => field.current?.focus({ preventScroll: true }), 320);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      lenis?.start();
      html.style.overflow = prev;
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      // The pill remounts after the drawer exits, so read the ref when the timer fires, not now.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      window.setTimeout(() => pill.current?.focus({ preventScroll: true }), 420);
    };
  }, [open, lenis, close]);

  /* keep the newest tokens in view unless the reader scrolled up */
  useEffect(() => {
    const el = scroller.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  }, [messages, open]);

  const send = useCallback(
    async (text: string) => {
      const q = text.trim().slice(0, 600);
      if (!q || busy) return;
      const user: Message = { id: uid(), role: "user", content: q };
      const bot: Message = { id: uid(), role: "assistant", content: "", streaming: true };
      const history = [...messages.filter((m) => !m.error), user];
      setMessages((ms) => [...ms, user, bot]);
      setInput("");
      setBusy(true);
      stick.current = true;
      if (field.current) field.current.style.height = "";

      const patch = (fn: (m: Message) => Message) => setMessages((ms) => ms.map((m) => (m.id === bot.id ? fn(m) : m)));
      const ac = new AbortController();
      abortRef.current = ac;

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history.map(({ role, content }) => ({ role, content })) }),
          signal: ac.signal,
        });
        if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buf = "";
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buf += decoder.decode(value, { stream: true });
          const lines = buf.split("\n");
          buf = lines.pop() ?? "";
          for (const line of lines) {
            if (!line.trim()) continue;
            const e = JSON.parse(line) as ChatEvent;
            if (e.t === "meta") {
              setMode(e.mode);
              patch((m) => ({ ...m, sources: e.sources, actions: e.actions, followUps: e.followUps }));
            } else if (e.t === "delta") patch((m) => ({ ...m, content: m.content + e.v }));
            else if (e.t === "error") patch((m) => ({ ...m, content: e.v, error: true }));
          }
        }
      } catch {
        if (ac.signal.aborted) patch((m) => ({ ...m, content: m.content || "_Stopped._" }));
        else patch((m) => ({ ...m, content: "I couldn't reach my notes just now. Try again, or email me directly.", error: true, actions: [{ kind: "email" }] }));
      } finally {
        patch((m) => ({ ...m, streaming: false }));
        setBusy(false);
        abortRef.current = null;
      }
    },
    [busy, messages]
  );

  const stop = () => abortRef.current?.abort();
  const reset = () => {
    stop();
    setMessages([]);
    setMode(null);
    field.current?.focus();
  };

  /* other parts of the site can open the chat: window.dispatchEvent(new CustomEvent("chat:open", { detail: { q } })) */
  useEffect(() => {
    const on = (e: Event) => {
      setOpen(true);
      const q = (e as CustomEvent<{ q?: string }>).detail?.q;
      if (q) window.setTimeout(() => send(q), 350);
    };
    window.addEventListener("chat:open", on);
    return () => window.removeEventListener("chat:open", on);
  }, [send]);

  const runAction = (a: ChatAction) => {
    if (a.kind === "email") {
      navigator.clipboard?.writeText(EMAIL).then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      });
      return;
    }
    if (a.kind === "project") {
      setOpen(false);
      if (document.getElementById(`work-${a.index}`)) {
        window.setTimeout(() => window.dispatchEvent(new CustomEvent("work:open", { detail: { index: a.index } })), 380);
      } else router.push(`/#work-${a.index}`);
    }
  };

  const lastBot = [...messages].reverse().find((m) => m.role === "assistant");
  const lastBotId = lastBot?.id;
  const asked = new Set(messages.filter((m) => m.role === "user").map((m) => m.content.trim().toLowerCase()));
  const followUps = (lastBot?.followUps ?? []).filter((q) => !asked.has(q.toLowerCase()));

  const status = mode === "local" ? "offline notes" : "résumé-grounded";

  return (
    <>
      <AnimatePresence>
        {ready && clearOfHero && !open && (
          <motion.button
            key="chat-pill"
            ref={pill}
            type="button"
            onClick={() => setOpen(true)}
            aria-haspopup="dialog"
            className="glass group fixed bottom-4 right-4 z-[60] flex items-center gap-3 rounded-full py-1.5 pl-1.5 pr-5 text-[13.5px] text-ctp-text sm:bottom-6 sm:right-6"
            initial={{ y: 90, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 90, opacity: 0 }}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 380, damping: 26 }}
          >
            <span className="relative grid h-9 w-9 place-items-center rounded-full bg-accent text-on-accent">
              <Sparkles size={16} className="transition-transform duration-500 group-hover:rotate-90" />
              <span aria-hidden className="chat-ping absolute inset-0 rounded-full border border-accent" />
            </span>
            <span>
              Chat with <span className="font-display text-[1.08em] italic">Pranav AI</span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="chat-scrim"
              aria-hidden
              className="fixed inset-0 z-[70] bg-[color-mix(in_srgb,var(--ctp-crust)_55%,transparent)] backdrop-blur-[3px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              onClick={close}
            />
            <motion.aside
              key="chat-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Chat with Pranav AI"
              className={`glass glass-solid fixed z-[71] flex flex-col overflow-hidden ${
                desktop ? "bottom-3 right-3 top-3 w-[min(460px,calc(100vw-24px))] rounded-[28px]" : "inset-x-0 bottom-0 h-[88svh] rounded-t-[28px]"
              }`}
              initial={desktop ? { x: "110%" } : { y: "100%" }}
              animate={desktop ? { x: 0 } : { y: 0 }}
              exit={desktop ? { x: "110%" } : { y: "100%" }}
              transition={spring}
              drag={desktop ? false : "y"}
              dragControls={dragControls}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={(_, info) => info.offset.y > 120 && close()}
            >
              {!desktop && (
                <span aria-hidden onPointerDown={startDrag} className="flex h-6 shrink-0 touch-none items-end justify-center">
                  <span className="h-1 w-10 rounded-full bg-ctp-surface2" />
                </span>
              )}

              <header onPointerDown={startDrag} className={`flex items-center gap-3 border-b ${hair} px-5 py-4 ${desktop ? "" : "touch-none pt-2"}`}>
                <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent font-display text-[1.15rem] italic text-on-accent">
                  sp.
                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-ctp-mantle bg-ctp-green" />
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="font-display text-[1.4rem] leading-none tracking-[-0.02em] text-ctp-text">
                    Pranav <em className="text-accent">AI</em>
                  </span>
                  <span className="mt-1.5 truncate font-mono text-[10px] uppercase tracking-[0.18em] text-ctp-subtext0">
                    AI version of me · {status}
                  </span>
                </div>
                {messages.length > 0 && (
                  <IconBtn label="New chat" onClick={reset}>
                    <RotateCcw size={15} />
                  </IconBtn>
                )}
                <IconBtn label="Close chat" onClick={close}>
                  <X size={16} />
                </IconBtn>
              </header>

              <div
                ref={scroller}
                data-lenis-prevent
                onScroll={(e) => {
                  const el = e.currentTarget;
                  stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
                }}
                className="flex-1 overflow-y-auto overscroll-contain px-5 py-6"
              >
                {messages.length === 0 ? (
                  <div className="flex min-h-full flex-col justify-end gap-7">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-ctp-subtext0">(007) Ask me</p>
                      <h3 className="mt-3 font-display text-[clamp(2.4rem,9vw,3rem)] leading-[0.95] tracking-[-0.03em] text-ctp-text">
                        Ask me <em className="text-accent">anything.</em>
                      </h3>
                      <p className="mt-3 max-w-[38ch] text-[14px] leading-relaxed text-ctp-subtext0">
                        I&apos;m an AI version of Pranav. I answer only from his résumé and project notes, and point you to his email for anything else.
                      </p>
                    </div>
                    <p className="-mb-4 font-mono text-[10px] uppercase tracking-[0.22em] text-ctp-subtext0">Quick questions · one click</p>
                    <ul className="flex flex-col gap-2" aria-label="Suggested questions">
                      {STARTERS.map((s, i) => (
                        <motion.li key={s} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: 0.15 + i * 0.06 }}>
                          <button
                            type="button"
                            onClick={() => send(s)}
                            className={`group flex w-full items-center justify-between gap-3 rounded-2xl border ${hair} px-4 py-3 text-left text-[14px] text-ctp-subtext1 transition-colors hover:border-accent hover:text-ctp-text`}
                          >
                            {s}
                            <ArrowUpRight size={15} className="shrink-0 text-ctp-overlay1 transition-all group-hover:rotate-45 group-hover:text-accent" />
                          </button>
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <ol className="flex flex-col gap-7" aria-live="polite">
                    {messages.map((m) =>
                      m.role === "user" ? (
                        <motion.li key={m.id} className="flex justify-end" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={spring}>
                          <p className="max-w-[85%] whitespace-pre-wrap rounded-[20px] rounded-br-md bg-ctp-surface0 px-4 py-2.5 text-[14.5px] leading-relaxed text-ctp-text">
                            {m.content}
                          </p>
                        </motion.li>
                      ) : (
                        <motion.li key={m.id} className="flex flex-col gap-2.5" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={spring}>
                          <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ctp-subtext0">
                            <span className={`h-1.5 w-1.5 rounded-full ${m.error ? "bg-ctp-red" : "bg-accent"}`} /> Pranav AI
                          </span>
                          {m.content ? (
                            <div className={"chat-md text-[14.5px] leading-relaxed text-ctp-subtext1"}>
                              <Markdown source={m.content} compact words />
                            </div>
                          ) : (
                            <Thinking />
                          )}
                          {!m.streaming && !!m.sources?.length && (
                            <motion.p
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="font-mono text-[10px] uppercase tracking-[0.16em] text-ctp-subtext0"
                            >
                              from · {m.sources.join(" · ")}
                            </motion.p>
                          )}
                          {!m.streaming && !!m.actions?.length && (
                            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={spring} className="flex flex-wrap gap-2">
                              {m.actions.map((a) => (
                                <ActionChip key={JSON.stringify(a)} a={a} onRun={runAction} copied={copied} />
                              ))}
                            </motion.div>
                          )}
                          {!m.streaming && m.id === lastBotId && !busy && followUps.length > 0 && (
                            <ul className="mt-1 flex flex-col items-start gap-1.5">
                              {followUps.map((q, i) => (
                                <motion.li key={q} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ ...spring, delay: 0.25 + i * 0.07 }}>
                                  <button
                                    type="button"
                                    onClick={() => send(q)}
                                    className="group flex items-center gap-2 text-left text-[13.5px] text-ctp-subtext0 transition-colors hover:text-accent"
                                  >
                                    <CornerDownRight size={13} className="shrink-0 text-ctp-overlay0 transition-colors group-hover:text-accent" />
                                    <span className="underline decoration-[color-mix(in_srgb,var(--ctp-text)_18%,transparent)] underline-offset-4 group-hover:decoration-accent">
                                      {q}
                                    </span>
                                  </button>
                                </motion.li>
                              ))}
                            </ul>
                          )}
                        </motion.li>
                      )
                    )}
                  </ol>
                )}
              </div>

              <form
                className={`border-t ${hair} p-3`}
                onSubmit={(e) => {
                  e.preventDefault();
                  send(input);
                }}
              >
                <div className={`flex items-end gap-2 rounded-[22px] border ${hair} bg-[color-mix(in_srgb,var(--ctp-base)_60%,transparent)] p-1.5 pl-4 transition-colors focus-within:border-accent`}>
                  <label htmlFor="chat-input" className="sr-only">
                    Ask Pranav AI
                  </label>
                  <textarea
                    id="chat-input"
                    ref={field}
                    rows={1}
                    maxLength={600}
                    value={input}
                    placeholder="Ask about my projects, stack, availability…"
                    onChange={(e) => {
                      setInput(e.target.value);
                      e.target.style.height = "auto";
                      e.target.style.height = `${Math.min(e.target.scrollHeight, 128)}px`;
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        send(input);
                      }
                    }}
                    className="max-h-32 flex-1 resize-none bg-transparent py-2.5 text-[14.5px] text-ctp-text outline-none placeholder:text-ctp-overlay0"
                  />
                  {busy ? (
                    <button
                      type="button"
                      onClick={stop}
                      aria-label="Stop answering"
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ctp-surface1 text-ctp-text transition-colors hover:bg-ctp-surface2"
                    >
                      <Square size={13} fill="currentColor" />
                    </button>
                  ) : (
                    <motion.button
                      type="submit"
                      aria-label="Send"
                      disabled={!input.trim()}
                      whileTap={{ scale: 0.9 }}
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent text-on-accent transition-opacity disabled:opacity-35"
                    >
                      <ArrowUp size={17} />
                    </motion.button>
                  )}
                </div>
                <p className="mt-2 px-2 font-mono text-[9.5px] uppercase tracking-[0.16em] text-ctp-subtext0">
                  AI · grounded in Pranav&apos;s notes · can still be wrong
                </p>
              </form>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
