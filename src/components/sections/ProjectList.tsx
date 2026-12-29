"use client";

import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { ArrowUpRight, Plus } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useLenis } from "@/components/motion/SmoothScroll";
import { projects, type Project } from "@/data/profile";
import Reveal from "@/components/motion/Reveal";
import Magnetic from "@/components/ui/Magnetic";
import DemoStatus from "@/components/ui/DemoStatus";
import SectionHead from "./SectionHead";

const hair = "border-[color-mix(in_srgb,var(--ctp-text)_12%,transparent)]";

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
        <span className="relative font-mono text-[12px] text-ctp-subtext0 transition-colors duration-500 group-hover:text-accent">{p.index}</span>
        <span className="relative flex min-w-0 flex-col gap-2">
          <span className="work-title font-display text-[clamp(1.9rem,3.6vw,3.6rem)] leading-[0.95] tracking-[-0.03em] text-ctp-text">
            {title}
            {sub && <span className="mt-1.5 block font-sans text-[clamp(1rem,1.3vw,1.2rem)] leading-snug tracking-normal text-ctp-subtext0">{sub}</span>}
          </span>
          <span className="text-[14px] text-ctp-subtext0">
            <span className="text-ctp-subtext1">{p.decision}</span>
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
              <span className="text-[12.5px] text-ctp-subtext0">{p.metric.label}</span>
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
            <div className="grid grid-cols-1 gap-8 pb-10 md:grid-cols-[4.5rem_1.25fr_1fr] md:gap-x-4 lg:gap-x-10">
              <span className="hidden md:block" />
              <div className="flex flex-col gap-6">
                <dl className="flex flex-col gap-5">
                  <div className="flex flex-col gap-1.5">
                    <dt className="text-[12.5px] text-accent">Problem</dt>
                    <dd className="max-w-[58ch] text-[16px] leading-relaxed text-ctp-text">{p.problem}</dd>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <dt className="text-[12.5px] text-accent">How it works</dt>
                    <dd className="max-w-[58ch] text-[15px] leading-relaxed text-ctp-subtext1">{p.architecture}</dd>
                  </div>
                </dl>
                <div className="flex flex-col gap-2.5">
                  <div className="flex flex-wrap gap-2">
                    {p.links.map((l) => (
                      <Magnetic key={l.href + l.label} strength={0.25}>
                        <a
                          href={l.href}
                          target="_blank"
                          rel="noreferrer"
                          data-cursor={l.label === "Live demo" ? "live" : "code"}
                          className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm ${
                            l.label === "Live demo" ? "bg-accent text-on-accent" : `border text-ctp-text hover:border-accent ${hair}`
                          }`}
                        >
                          {l.label} <ArrowUpRight size={14} />
                        </a>
                      </Magnetic>
                    ))}
                  </div>
                  {p.wake && <DemoStatus index={p.index} />}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {p.stack.map((s) => (
                    <span key={s} className={`rounded-full border px-2.5 py-1 font-mono text-[10px] text-ctp-subtext1 ${hair}`}>
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <figure className={`flex flex-col gap-3 self-start rounded-[22px] border p-6 ${hair} bg-[color-mix(in_srgb,var(--ctp-mantle)_70%,transparent)]`}>
                <span className="text-[12.5px] text-accent">Result</span>
                {p.metric && <span className="font-display text-[clamp(2.6rem,4.4vw,4rem)] italic leading-[0.9] tracking-[-0.03em] text-ctp-text">{p.proof.value}</span>}
                <figcaption className="flex flex-col gap-2">
                  <span className="text-[15px] leading-snug text-ctp-text">{p.metric ? p.proof.label : `${p.proof.value} ${p.proof.label}`}</span>
                  <span className="text-[13px] leading-relaxed text-ctp-subtext0">{p.proof.detail}</span>
                </figcaption>
              </figure>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

export default function ProjectList({ images }: { images: Record<string, string | null> }) {
  // the first project starts open so the Problem → Architecture → Metric format is visible without a click
  const [open, setOpen] = useState<string | null>(projects[0]?.index ?? null);
  const [hovered, setHovered] = useState<number | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 260, damping: 28, mass: 0.6 });

  const showPreview = hovered !== null && open !== projects[hovered]?.index && Boolean(images[projects[hovered]?.index]);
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
      <SectionHead title="Projects" />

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
          {projects.map((p) => (
            <div key={p.index} className="relative h-[240px] w-[320px] shrink-0">
              {images[p.index] && <Image src={images[p.index]!} alt="" fill sizes="320px" className="object-cover" />}
            </div>
          ))}
        </motion.div>
      </motion.div>
    </Reveal>
  );
}
