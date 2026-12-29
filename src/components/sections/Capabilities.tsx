"use client";

import { useState } from "react";
import DotMatrix, { type SceneName } from "@/components/fx/DotMatrix";
import Reveal from "@/components/motion/Reveal";
import { capabilities, techStack } from "@/data/profile";
import SectionHead from "./SectionHead";

const hair = "border-[color-mix(in_srgb,var(--ctp-text)_14%,transparent)]";

/** Four skills beside one big dot board. Pointing at, tapping or tabbing to a skill draws it on the board. */
export default function Capabilities() {
  const [active, setActive] = useState(0);
  const [hot, setHot] = useState(false);

  return (
    <Reveal as="section" id="capabilities" className="relative flex flex-col gap-[clamp(28px,4vw,56px)] px-[var(--gutter)] py-[clamp(72px,11vh,130px)]">
      <SectionHead title="Skills" />
      <div className="grid grid-cols-1 gap-x-[clamp(28px,4vw,64px)] gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="relative order-first h-[240px] overflow-hidden rounded-[14px] bg-[var(--ctp-crust)] p-3 sm:h-[320px] lg:order-last lg:h-auto lg:min-h-[520px] lg:p-5">
          <DotMatrix scene={capabilities[active].icon as SceneName} active={hot} />
        </div>
        <ul className={`border-b ${hair}`} onPointerLeave={() => setHot(false)}>
          {capabilities.map((c, i) => {
            const on = i === active;
            return (
              <li key={c.title} className={`border-t ${hair}`}>
                <button
                  type="button"
                  aria-expanded={on}
                  onClick={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onPointerEnter={(e) => {
                    if (e.pointerType !== "mouse") return;
                    setActive(i);
                    setHot(true);
                  }}
                  className="flex w-full flex-col py-[clamp(16px,2vw,24px)] text-left"
                >
                  <span className={`font-display text-[clamp(2rem,3.2vw,3.2rem)] leading-[0.95] transition-colors duration-300 ${on ? "text-ctp-text" : "text-ctp-overlay1"}`}>{c.title}</span>
                  <span className={`skill-body ${on ? "is-open" : ""}`}>
                    <span className="block overflow-hidden">
                      <span className="block max-w-[52ch] pt-3 text-[16.5px] leading-relaxed text-ctp-subtext1">{c.description}</span>
                      <span className="block max-w-[52ch] pt-2 text-[15px] leading-relaxed text-ctp-subtext0">{c.tools.join(", ")}</span>
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <p className="max-w-[62ch] text-[17px] leading-relaxed text-ctp-subtext1">
        I write {techStack.Languages.slice(0, -1).join(", ")} and {techStack.Languages.at(-1)}. I practise data structures and algorithms in Java, with more than 250 problems solved on LeetCode.
      </p>
    </Reveal>
  );
}
