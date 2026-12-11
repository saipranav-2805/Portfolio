"use client";

import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { ArrowUpRight, Plus } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useLenis } from "@/components/motion/SmoothScroll";
import { projects, type Project } from "@/data/profile";
import Reveal from "@/components/motion/Reveal";
import Magnetic from "@/components/ui/Magnetic";
import SectionHead from "./SectionHead";
import AskAI from "@/components/chat/AskAI";

const hair = "border-[color-mix(in_srgb,var(--ctp-text)_12%,transparent)]";

/** Generated stand-in until a real screenshot exists. */
function GeneratedVisual({ p, i }: { p: Project; i: number }) {
  const metric = p.highlights[0];
  return (
    <div className="relative h-full w-full overflow-hidden bg-ctp-mantle">
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(80% 70% at ${20 + i * 15}% ${30 + (i % 2) * 40}%, color-mix(in srgb, var(--accent) 38%, transparent), transparent 70%)`,
        }}
      />
      <div className="absolute inset-0 opacity-50 [background-image:radial-gradient(var(--ctp-surface2)_1px,transparent_1.2px)] [background-size:12px_12px]" />
      <span className="absolute -bottom-[0.18em] -right-[0.04em] font-display text-[11rem] italic leading-none text-[color-mix(in_srgb,var(--ctp-text)_12%,transparent)]">
        {p.index}
      </span>
      <div className="relative flex h-full flex-col justify-between p-5">
        <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-accent">{p.tagline}</span>
        <div className="flex flex-col gap-3">
          <span className="max-w-[22ch] text-[15px] leading-snug text-ctp-text">{metric}</span>
          <span className="flex flex-wrap gap-1">
            {p.stack.slice(0, 4).map((s) => (
              <span key={s} className="rounded-full bg-[color-mix(in_srgb,var(--ctp-crust)_70%,transparent)] px-2 py-0.5 font-mono text-[10px] text-ctp-subtext1">
                {s}
              </span>
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}

function Row({ p, open, onToggle, onHover }: { p: Project; open: boolean; onToggle: () => void; onHover: (h: boolean) => void }) {
  const [title, sub] = p.title.split(" — ");
  return (
    <li id={`work-${p.index}`} data-r="rise" className={`border-b ${hair} scroll-mt-28`}>
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        onPointerEnter={() => onHover(true)}
        onPointerLeave={() => onHover(false)}
        data-cursor={open ? "close" : "open"}
        className="work-row group relative grid w-full grid-cols-[3rem_1fr_auto] items-center gap-x-4 py-[clamp(16px,2.4vw,28px)] text-left md:grid-cols-[4.5rem_1fr_auto_auto]"
      >
        <span aria-hidden className="work-fill absolute inset-0 origin-left bg-[color-mix(in_srgb,var(--accent)_7%,transparent)]" />
        <span className="relative font-mono text-[12px] text-ctp-overlay1 transition-colors duration-500 group-hover:text-accent">{p.index}</span>
        <span className="relative flex min-w-0 flex-col gap-2">
          <span className="work-title font-display text-[clamp(1.9rem,3.6vw,3.6rem)] leading-[0.95] tracking-[-0.03em] text-ctp-text">
            {title}
            {sub && <span className="italic text-ctp-overlay2"> — {sub}</span>}
          </span>
          <span className="text-[14px] text-ctp-subtext0">
            {p.tagline}
            {p.metric && (
              <span className="ml-2 font-mono text-[11px] text-accent md:hidden">
                {p.metric.value} · {p.metric.label}
              </span>
            )}
          </span>
        </span>
        <span className="relative hidden items-center gap-8 md:flex">
          {p.metric && (
            <span className="flex flex-col items-end gap-1 text-right">
              <span className="font-display text-[clamp(1.8rem,2.6vw,2.6rem)] italic leading-none tracking-[-0.02em] text-accent">
                {p.metric.value}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ctp-overlay1">{p.metric.label}</span>
            </span>
          )}
          <span className="hidden max-w-[17rem] flex-wrap justify-end gap-1.5 xl:flex">
            {p.stack.slice(0, 3).map((s) => (
              <span key={s} className={`rounded-full border px-2.5 py-1 font-mono text-[10px] text-ctp-subtext1 ${hair}`}>
                {s}
              </span>
            ))}
          </span>
        </span>
        <span className={`relative grid h-11 w-11 place-items-center rounded-full border transition-colors duration-500 group-hover:border-accent group-hover:bg-accent group-hover:text-on-accent ${hair}`}>
          <Plus size={18} className={`transition-transform duration-500 ${open ? "rotate-45" : ""}`} />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 180, damping: 26 }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-1 gap-8 pb-10 md:grid-cols-[4.5rem_1fr_1fr] md:gap-x-4">
              <span className="hidden md:block" />
              <div className="flex flex-col gap-6">
                <p className="max-w-[52ch] text-[16px] leading-relaxed text-ctp-subtext1">{p.summary}</p>
                <div className="flex flex-wrap gap-2">
                  {p.links.map((l) => (
                    <Magnetic key={l.href + l.label} strength={0.25}>
                      <a
                        href={l.href}
                        target="_blank"
                        rel="noreferrer"
                        className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm ${
                          l.label === "Live" ? "bg-accent text-on-accent" : `border text-ctp-text hover:border-accent ${hair}`
                        }`}
                      >
                        {l.label} <ArrowUpRight size={14} />
                      </a>
                    </Magnetic>
                  ))}
                  <AskAI variant="pill" q={`Tell me more about ${p.title.split(" — ")[0]}`} label="Ask AI about it" />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {p.stack.map((s) => (
                    <span key={s} className={`rounded-full border px-2.5 py-1 font-mono text-[10px] text-ctp-subtext1 ${hair}`}>
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <ol className="flex flex-col">
                {p.highlights.map((h, k) => (
                  <li key={k} className={`grid grid-cols-[2rem_1fr] gap-2 border-t py-3 text-[14px] leading-relaxed text-ctp-subtext1 ${hair}`}>
                    <span className="font-mono text-[11px] text-accent">{String(k + 1).padStart(2, "0")}</span>
                    {h}
                  </li>
                ))}
              </ol>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

export default function ProjectList({ images }: { images: Record<string, string | null> }) {
  const [open, setOpen] = useState<string | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 260, damping: 28, mass: 0.6 });

  const showPreview = hovered !== null && open !== projects[hovered]?.index;
  const lenis = useLenis();

  // Deep links: the chat's "Open project" action dispatches `work:open`; other pages link to /#work-NN.
  useEffect(() => {
    const reveal = (index: string) => {
      if (!projects.some((p) => p.index === index)) return;
      setOpen(index);
      const el = document.getElementById(`work-${index}`);
      if (!el) return;
      if (lenis) lenis.scrollTo(el, { offset: -110, duration: 1.4 });
      else el.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    const onOpen = (e: Event) => reveal((e as CustomEvent<{ index: string }>).detail.index);
    window.addEventListener("work:open", onOpen);
    const m = /^#work-(\d{2})$/.exec(location.hash);
    const t = m ? window.setTimeout(() => reveal(m[1]), 700) : undefined;
    return () => {
      window.removeEventListener("work:open", onOpen);
      window.clearTimeout(t);
    };
  }, [lenis]);

  return (
    <Reveal as="section" id="work" className="relative flex flex-col gap-[clamp(28px,3.6vw,48px)] px-[var(--gutter)] py-[clamp(64px,9vh,112px)]">
      <SectionHead index="004" label="Selected work" lines={["Selected", "work."]} aside={`${String(projects.length).padStart(2, "0")} projects · click a row`} ask="What's your strongest project?" />

      <ul
        className={`border-t ${hair}`}
        onPointerMove={(e) => {
          x.set(e.clientX);
          y.set(e.clientY);
        }}
      >
        {projects.map((p, i) => (
          <Row
            key={p.index}
            p={p}
            open={open === p.index}
            onToggle={() => setOpen((o) => (o === p.index ? null : p.index))}
            onHover={(h) => setHovered(h ? i : null)}
          />
        ))}
      </ul>

      {/* Cursor-following preview: a vertical film strip that slides to the hovered project. */}
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-40 hidden h-[240px] w-[320px] overflow-hidden rounded-2xl border border-[color-mix(in_srgb,var(--ctp-text)_14%,transparent)] shadow-2xl shadow-black/40 [@media(pointer:fine)]:block"
        style={{ x: sx, y: sy, translateX: "24px", translateY: "-50%" }}
        initial={false}
        animate={{ opacity: showPreview ? 1 : 0, scale: showPreview ? 1 : 0.6, rotate: showPreview ? -3 : 6 }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
      >
        <motion.div
          className="flex flex-col"
          animate={{ y: `${-(hovered ?? 0) * 240}px` }}
          transition={{ type: "spring", stiffness: 200, damping: 28 }}
        >
          {projects.map((p, i) => (
            <div key={p.index} className="relative h-[240px] w-[320px] shrink-0">
              {images[p.index] ? (
                <Image src={images[p.index]!} alt="" fill sizes="320px" className="object-cover" />
              ) : (
                <GeneratedVisual p={p} i={i} />
              )}
            </div>
          ))}
        </motion.div>
      </motion.div>
    </Reveal>
  );
}
