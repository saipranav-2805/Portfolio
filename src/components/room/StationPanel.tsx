"use client";

import { AnimatePresence, m as motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Copy, Download, FileText, X } from "lucide-react";
import { useState } from "react";
import DemoStatus from "@/components/ui/DemoStatus";
import { usePortal } from "@/components/portal/PortalProvider";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import { BOOKING_URL, EMAIL, GITHUB_URL, LINKEDIN_URL, RESUME_URL, profile, projects, techStack } from "@/data/profile";
import { useClock } from "@/hooks/useClock";
import { istHours, skyAt } from "./sky";
import { roomStore, useRoom } from "./store";
import { STATIONS, type StationId, stationById } from "./stations";

const hair = "border-[color-mix(in_srgb,var(--ctp-text)_10%,transparent)]";
const pill = `inline-flex items-center gap-1.5 rounded-full border ${hair} px-3 py-1.5 font-mono text-[11px] text-ctp-subtext1 transition-colors hover:border-accent hover:text-accent`;

function Title({ a, b }: { a: string; b: string }) {
  return (
    <h2 className="font-display text-[2.6rem] leading-[0.95] tracking-[-0.03em] text-ctp-text">
      {a} <em className="text-accent">{b}</em>
    </h2>
  );
}

function Projects() {
  const { go } = usePortal();
  return (
    <div className="flex flex-col gap-6">
      <Title a="Selected" b="work." />
      <ol className="flex flex-col">
        {projects.map((p) => (
          <li key={p.index} className={`flex flex-col gap-2 border-t ${hair} py-4`}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-display text-[1.45rem] leading-tight text-ctp-text">
                <span className="mr-2 font-mono text-[11px] text-ctp-subtext0">{p.index}</span>
                {p.title.split(" — ")[0]}
              </span>
              {p.metric && <span className="shrink-0 font-display text-[1.3rem] italic text-accent">{p.metric.value}</span>}
            </div>
            <p className="text-[13.5px] leading-relaxed text-ctp-subtext0">{p.summary}</p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {p.links.map((l) => (
                <a key={l.href + l.label} href={l.href} target="_blank" rel="noreferrer" className={pill}>
                  {l.label} <ArrowUpRight size={11} />
                </a>
              ))}
              <button type="button" className={pill} onClick={() => go(`/#work-${p.index}`, undefined, "the work")}>
                Full write-up <ArrowRight size={11} />
              </button>
            </div>
            {p.wake && <DemoStatus index={p.index} className="pt-1 !text-[10.5px]" />}
          </li>
        ))}
      </ol>
    </div>
  );
}

function Stack() {
  return (
    <div className="flex flex-col gap-6">
      <Title a="My" b="stack." />
      <p className="text-[14px] leading-relaxed text-ctp-subtext0">{profile.headline}</p>
      {Object.entries(techStack).map(([group, items]) => (
        <div key={group} className={`flex flex-col gap-2.5 border-t ${hair} pt-4`}>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ctp-subtext0">{group}</span>
          <div className="flex flex-wrap gap-1.5">
            {items.map((i) => (
              <span key={i} className={`rounded-full border ${hair} px-2.5 py-1 font-mono text-[11px] text-ctp-subtext1`}>
                {i}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function Contact() {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-col gap-6">
      <Title a="Let's" b="talk." />
      <p className="text-[14.5px] leading-relaxed text-ctp-subtext0">{profile.availability}</p>
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() =>
            navigator.clipboard?.writeText(EMAIL).then(() => {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1800);
            })
          }
          className={`flex items-center justify-between rounded-2xl border ${hair} px-4 py-3 text-left text-[14px] text-ctp-text transition-colors hover:border-accent`}
        >
          <span className="truncate font-mono text-[12.5px]">{EMAIL}</span>
          {copied ? <Check size={15} className="text-ctp-green" /> : <Copy size={15} className="text-ctp-overlay1" />}
        </button>
        <div className="flex gap-2">
          <a href={RESUME_URL} target="_blank" rel="noreferrer" className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-accent px-4 py-3 text-[14px] font-medium text-on-accent">
            <FileText size={15} /> Open résumé
          </a>
          <a
            href={RESUME_URL}
            download="Sai-Pranav-Yellaram-Resume.pdf"
            aria-label="Download résumé (PDF)"
            className={`grid place-items-center rounded-2xl border ${hair} px-4 text-ctp-text transition-colors hover:border-accent hover:text-accent`}
          >
            <Download size={15} />
          </a>
        </div>
        <a href={BOOKING_URL} className={`flex items-center justify-center gap-2 rounded-2xl border ${hair} px-4 py-3 text-[14px] text-ctp-text hover:border-accent`}>
          Book a chat <ArrowUpRight size={14} />
        </a>
      </div>
      <div className="flex gap-2">
        <a href={LINKEDIN_URL} target="_blank" rel="noreferrer" className={pill}>
          <LinkedinIcon size={12} /> LinkedIn
        </a>
        <a href={GITHUB_URL} target="_blank" rel="noreferrer" className={pill}>
          <GithubIcon size={12} /> GitHub
        </a>
      </div>
    </div>
  );
}

function Shelf() {
  return (
    <div className="flex flex-col gap-6">
      <Title a="Certs &" b="wins." />
      <ul className="flex flex-col">
        {profile.certifications.map((c) => (
          <li key={c.name} className={`flex flex-col gap-1 border-t ${hair} py-3.5`}>
            <span className="text-[15px] text-ctp-text">{c.name}</span>
            <span className="font-mono text-[11px] text-ctp-subtext0">
              {c.issuer}
              {c.year && ` · ${c.year}`}
            </span>
          </li>
        ))}
        {profile.achievements.map((a) => (
          <li key={a} className={`flex items-center gap-3 border-t ${hair} py-3.5 text-[15px] text-ctp-text`}>
            <span className="font-display text-[1.6rem] italic leading-none text-accent">250+</span> {a.replace(/^Solved 250\+ /, "")}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Vadodara() {
  const { time, date } = useClock("Asia/Kolkata");
  const sky = skyAt(istHours());
  const diff = -new Date().getTimezoneOffset() - 330;
  const rel = diff === 0 ? "Same time zone as you" : `${Math.abs(diff / 60).toFixed(diff % 60 ? 1 : 0)}h ${diff > 0 ? "behind" : "ahead of"} you`;
  return (
    <div className="flex flex-col gap-6">
      <Title a={`${profile.location.city},`} b="now." />
      <div className="flex flex-col gap-1">
        <span className="font-display text-[4rem] leading-none tracking-[-0.03em] text-ctp-text tabular-nums">{time.slice(0, 5)}</span>
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ctp-subtext0">
          {date} · IST · {rel}
        </span>
      </div>
      <p className="text-[14.5px] leading-relaxed text-ctp-subtext0">
        {sky.name} over {profile.location.city}, {profile.location.region}. The sky outside the window and the light on the floor follow the real time of day there.
      </p>
      <p className="text-[14.5px] leading-relaxed text-ctp-subtext0">{profile.availability}</p>
    </div>
  );
}

function OffScreen() {
  const sound = useRoom((s) => s.sound);
  return (
    <div className="flex flex-col gap-6">
      <Title a="Off-" b="screen." />
      <ul className="flex flex-col">
        {profile.hobbies.map((h) => (
          <li key={h.name} className={`flex flex-col gap-1 border-t ${hair} py-3.5`}>
            <span className="text-[15px] text-ctp-text">{h.name}</span>
            <span className="text-[13.5px] text-ctp-subtext0">{h.note}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={pill} onClick={() => roomStore.set((s) => ({ strum: s.strum + 1 }))}>
          Strum the guitar
        </button>
        <button type="button" className={pill} onClick={() => roomStore.set((s) => ({ bounce: s.bounce + 1 }))}>
          Kick the ball
        </button>
        <button type="button" className={pill} aria-pressed={sound} onClick={() => roomStore.set((s) => ({ sound: !s.sound }))}>
          {sound ? "Pause the lo-fi" : "Play some lo-fi"}
        </button>
      </div>
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ctp-subtext0">
        Look around: the Madrid jersey (give it a nudge), the poster, the reactor on the shelf. The desk speaker plays lo-fi too.
      </p>
    </div>
  );
}

const BODY: Record<StationId, () => React.JSX.Element> = {
  monitor: Projects,
  laptop: Stack,
  folder: Contact,
  shelf: Shelf,
  window: Vadodara,
  corner: OffScreen,
};

/** Glass side panel with the readable details of the focused station. */
export default function StationPanel() {
  const focused = useRoom((s) => s.focused);
  const station = focused ? stationById(focused) : null;
  const i = station ? STATIONS.indexOf(station) : -1;
  const step = (d: number) => roomStore.set({ focused: STATIONS[(i + d + STATIONS.length) % STATIONS.length].id });
  const Body = focused ? BODY[focused] : null;

  return (
    <AnimatePresence>
      {station && Body && (
        <motion.aside
          key="panel"
          role="dialog"
          aria-label={station.label}
          className="glass glass-solid fixed bottom-3 right-3 top-3 z-30 flex w-[min(440px,calc(100vw-24px))] flex-col overflow-hidden rounded-[28px]"
          initial={{ x: "110%" }}
          animate={{ x: 0 }}
          exit={{ x: "110%" }}
          transition={{ type: "spring", stiffness: 260, damping: 32 }}
        >
          <header className={`flex items-center justify-between gap-3 border-b ${hair} px-5 py-4`}>
            <button type="button" onClick={() => roomStore.set({ focused: null })} className="flex items-center gap-2 text-[13px] text-ctp-subtext0 transition-colors hover:text-accent">
              <ArrowLeft size={15} /> Back to the room
            </button>
            <div className="flex items-center gap-1.5">
              <button type="button" aria-label="Previous station" onClick={() => step(-1)} className={`grid h-8 w-8 place-items-center rounded-full border ${hair} text-ctp-subtext0 hover:border-accent hover:text-accent`}>
                <ArrowLeft size={14} />
              </button>
              <button type="button" aria-label="Next station" onClick={() => step(1)} className={`grid h-8 w-8 place-items-center rounded-full border ${hair} text-ctp-subtext0 hover:border-accent hover:text-accent`}>
                <ArrowRight size={14} />
              </button>
              <button type="button" aria-label="Close" onClick={() => roomStore.set({ focused: null })} className={`grid h-8 w-8 place-items-center rounded-full border ${hair} text-ctp-subtext0 hover:border-accent hover:text-accent`}>
                <X size={14} />
              </button>
            </div>
          </header>
          <AnimatePresence mode="wait">
            <motion.div
              key={station.id}
              className="flex-1 overflow-y-auto overscroll-contain px-6 py-6"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            >
              <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.24em] text-ctp-subtext0">
                ({station.index}) {station.hint} · {station.label}
              </p>
              <Body />
            </motion.div>
          </AnimatePresence>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
