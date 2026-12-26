"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { type ComponentType, useCallback, useEffect, useRef, useState } from "react";
import type { Ask, ChatPanelProps } from "./ChatPanel";
import { loadChatPanel, warmChatPanel } from "./loadChatPanel";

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

/** "Chat with Pranav AI": the floating pill. The drawer itself (ChatPanel) is fetched the first time it's wanted. */
export default function ChatDock() {
  const clearOfHero = useClearOfHero();
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [ask, setAsk] = useState<Ask | null>(null);
  const [Panel, setPanel] = useState<ComponentType<ChatPanelProps> | null>(null);
  const pill = useRef<HTMLButtonElement>(null);
  const nextAsk = useRef(0);

  const show = useCallback((q?: string) => {
    setOpen(true);
    setFailed(false);
    if (q) setAsk({ id: ++nextAsk.current, q });
    loadChatPanel().then(
      (mod) => setPanel(() => mod.default),
      () => {
        setOpen(false);
        setFailed(true);
      },
    );
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    // The pill remounts after the drawer exits, so focus it once it's back.
    window.setTimeout(() => pill.current?.focus({ preventScroll: true }), 420);
  }, []);

  /* other parts of the site can open the chat: window.dispatchEvent(new CustomEvent("chat:open", { detail: { q } })) */
  useEffect(() => {
    const on = (e: Event) => show((e as CustomEvent<{ q?: string }>).detail?.q);
    window.addEventListener("chat:open", on);
    return () => window.removeEventListener("chat:open", on);
  }, [show]);

  const loading = open && !Panel;
  const visible = loading || failed || (clearOfHero && !open);

  return (
    <>
      <AnimatePresence>
        {visible && (
          <motion.button
            key="chat-pill"
            ref={pill}
            type="button"
            onClick={() => show()}
            onPointerEnter={warmChatPanel}
            onFocus={warmChatPanel}
            aria-haspopup="dialog"
            aria-busy={loading}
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
            {failed ? (
              <span role="status">Chat didn&apos;t load. Tap to retry</span>
            ) : loading ? (
              <span role="status">Opening chat…</span>
            ) : (
              <span>
                Chat with <span className="font-display text-[1.08em] italic">Pranav AI</span>
              </span>
            )}
          </motion.button>
        )}
      </AnimatePresence>
      {Panel && <Panel open={open} ask={ask} onClose={close} />}
    </>
  );
}
