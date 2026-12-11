"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Palette, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/data/profile";
import { useClock } from "@/hooks/useClock";
import ThemePanel from "@/components/theme/ThemePanel";
import RollText from "@/components/ui/RollLink";
import Magnetic from "@/components/ui/Magnetic";
import { useLenis } from "@/components/motion/SmoothScroll";
import { usePortal } from "@/components/portal/PortalProvider";

const LINKS = [
  { label: "About", href: "#top" },
  { label: "Work", href: "#work" },
  { label: "Playground", href: "#playground" },
  { label: "Contact", href: "#contact" },
];

/** Floating glass pill. Hides on scroll down, returns on scroll up; theme engine lives in its popover. */
export default function Navbar() {
  const [shown, setShown] = useState(false);
  const [tucked, setTucked] = useState(false);
  const [open, setOpen] = useState(false);
  const { scrollY } = useScroll();
  const { time } = useClock(profile.location.timeZone);
  const lenis = useLenis();
  const { go } = usePortal();
  const router = useRouter();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const show = () => setShown(true);
    window.addEventListener("intro:start", show);
    const t = window.setTimeout(show, 2600);
    return () => {
      window.removeEventListener("intro:start", show);
      window.clearTimeout(t);
    };
  }, []);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    if (y < 240) setTucked(false);
    else if (Math.abs(y - prev) > 2) setTucked(y > prev && !open);
  });

  // The intro choreography assumes we start at the top.
  useEffect(() => {
    history.scrollRestoration = "manual";
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!panelRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", esc);
    };
  }, [open]);

  const jump = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    const el = document.querySelector(href);
    if (!el) {
      router.push(`/${href}`);
      return;
    }
    if (lenis) lenis.scrollTo(el as HTMLElement, { offset: -40, duration: 1.4 });
    else el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <motion.header
      ref={panelRef}
      className="fixed inset-x-0 top-4 z-50 flex justify-center px-4"
      initial={{ y: -120 }}
      animate={{ y: shown && !tucked ? 0 : -120 }}
      transition={{ type: "spring", stiffness: 260, damping: 28 }}
    >
      <div className="relative">
        <nav className="glass flex items-center gap-1 rounded-full p-1.5 pl-4 text-sm" aria-label="Primary">
          <a href="#top" onClick={jump("#top")} data-cursor="top" className="mr-2 font-display text-xl italic leading-none text-[var(--ctp-text)]">
            sp<span className="text-[var(--accent)]">.</span>
          </a>

          <ul className="hidden items-center md:flex">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} onClick={jump(l.href)} className="block rounded-full px-3 py-2 text-[var(--ctp-subtext1)]">
                  <RollText>{l.label}</RollText>
                </a>
              </li>
            ))}
          </ul>

          <span className="mx-2 hidden h-4 w-px bg-[color-mix(in_srgb,var(--ctp-text)_14%,transparent)] sm:block" />
          <span className="hidden items-center gap-2 px-2 font-mono text-[11px] tabular-nums text-ctp-overlay2 sm:flex">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inset-0 animate-ping rounded-full bg-[var(--ctp-green)] opacity-60" />
              <span className="relative h-1.5 w-1.5 rounded-full bg-[var(--ctp-green)]" />
            </span>
            {time.slice(0, 5)} {profile.location.tzLabel}
          </span>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label="Theme settings"
            data-cursor="theme"
            className="grid h-9 w-9 place-items-center rounded-full text-[var(--ctp-subtext1)] transition-colors hover:bg-[color-mix(in_srgb,var(--ctp-text)_8%,transparent)] hover:text-[var(--accent)]"
          >
            {open ? <X size={16} /> : <Palette size={16} />}
          </button>

          <Magnetic strength={0.25} className="room-entry">
            <button
              type="button"
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                go("/room", { x: r.left + r.width / 2, y: r.top + r.height / 2 });
              }}
              data-cursor="enter"
              className="flex items-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-on-accent"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--ctp-crust)]" />
              3D Room
            </button>
          </Magnetic>
        </nav>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.96, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -6, scale: 0.97, filter: "blur(4px)" }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              className="glass glass-solid absolute right-0 top-[calc(100%+10px)] w-[min(340px,calc(100vw-32px))] origin-top-right rounded-3xl p-4"
            >
              <ThemePanel />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.header>
  );
}
