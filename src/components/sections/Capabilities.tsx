"use client";

import { useState } from "react";
import { capabilities, techStack } from "@/data/profile";
import DotMatrix, { type SceneName } from "@/components/fx/DotMatrix";
import Reveal from "@/components/motion/Reveal";
import SectionHead from "./SectionHead";

const SCENE: Record<string, SceneName> = { server: "server", brain: "brain", layout: "layout", cpu: "cpu" };
const CAPTION: Record<SceneName, string> = {
  server: "packets / 3 nodes",
  brain: "signal / 3-4-2 net",
  layout: "render / layout pass",
  cpu: "ci / test bus",
};
// A few concrete tools per card, pulled from the stack so the cards stay in sync with profile.ts.
const TOOLS: Record<string, string[]> = {
  server: ["Node.js", "Express.js", "FastAPI", "MongoDB"],
  brain: ["Gemini API", "Pydantic", "Structured Outputs", "LLM Evaluation"],
  layout: ["React", "TypeScript", "Server-Sent Events", "JWT"],
  cpu: ["pytest", "Vitest", "GitHub Actions (CI)", "Docker"],
};

function Card({ i, title, description, icon }: { i: number; title: string; description: string; icon: string }) {
  const [hover, setHover] = useState(false);
  const scene = SCENE[icon] ?? "server";
  return (
    <article
      data-r="rise"
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--sx", `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty("--sy", `${e.clientY - r.top}px`);
      }}
      className="cap-card group relative flex flex-col overflow-hidden rounded-[22px] border border-[color-mix(in_srgb,var(--ctp-text)_10%,transparent)] bg-[color-mix(in_srgb,var(--ctp-mantle)_70%,transparent)]"
    >
      <div className="flex flex-col border-b border-[color-mix(in_srgb,var(--ctp-text)_8%,transparent)]">
        <div className="flex items-center justify-between px-4 pt-3 font-mono text-[10px] uppercase tracking-[0.2em]">
          <span className="text-ctp-overlay1">{String(i + 1).padStart(2, "0")}</span>
          <span className="flex items-center gap-2 text-ctp-overlay0 transition-colors duration-500 group-hover:text-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {CAPTION[scene]}
          </span>
        </div>
        <div className="h-[210px] px-3 pb-3 pt-2">
          <DotMatrix scene={scene} active={hover} />
        </div>
      </div>
      <div className="relative flex flex-1 flex-col gap-4 p-5">
        <h3 className="font-display text-[1.9rem] leading-[0.95] tracking-[-0.02em] text-ctp-text">
          {title.split(" & ").map((part, k, arr) => (
            <span key={k}>
              {k > 0 && <span className="italic text-accent"> & </span>}
              {k === arr.length - 1 && arr.length > 1 ? <span className="italic">{part}</span> : part}
            </span>
          ))}
        </h3>
        <p className="text-[14px] leading-relaxed text-ctp-subtext0">{description}</p>
        <ul className="mt-auto flex flex-wrap gap-1.5 pt-2">
          {(TOOLS[icon] ?? []).map((t) => (
            <li key={t} className="rounded-full border border-[color-mix(in_srgb,var(--ctp-text)_12%,transparent)] px-2.5 py-1 font-mono text-[10px] text-ctp-subtext1">
              {t}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export default function Capabilities() {
  const toolCount = Object.values(techStack).reduce((n, v) => n + v.length, 0);
  return (
    <Reveal as="section" id="capabilities" className="relative flex flex-col gap-[clamp(28px,3.6vw,48px)] px-[var(--gutter)] py-[clamp(64px,9vh,112px)]">
      <SectionHead index="003" label="What I do" lines={["What I", "do."]} aside={`4 disciplines · ${toolCount} tools`} ask="What's your stack, and what have you built with it?" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {capabilities.map((c, i) => (
          <Card key={c.title} i={i} {...c} />
        ))}
      </div>
    </Reveal>
  );
}
