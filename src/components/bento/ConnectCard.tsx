"use client";

import { ArrowUpRight, Check, Copy, FileText } from "lucide-react";
import { useState } from "react";
import { BOOKING_URL, EMAIL, GITHUB_URL, LINKEDIN_URL, RESUME_URL } from "@/data/profile";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import Magnetic from "@/components/ui/Magnetic";
import SpotCard from "@/components/ui/SpotCard";
import Kicker from "./Kicker";

const hair = "border-[color-mix(in_srgb,var(--ctp-text)_12%,transparent)]";

export default function ConnectCard() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <SpotCard className="flex flex-col justify-between gap-6 p-5">
      <Kicker right="reply < 24h">Let&apos;s connect</Kicker>
      <h3 className="font-display text-[2.2rem] leading-[0.95] tracking-[-0.02em] text-ctp-text">
        Say <span className="italic text-accent">hello.</span>
      </h3>
      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={copy}
          data-cursor={copied ? "copied" : "copy"}
          className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left font-mono text-[11px] text-ctp-subtext1 transition-colors hover:border-accent ${hair}`}
        >
          <span className="truncate">{EMAIL}</span>
          {copied ? <Check size={14} className="shrink-0 text-ctp-green" /> : <Copy size={14} className="shrink-0" />}
        </button>
        <div className="flex items-center gap-2">
          <Magnetic strength={0.3}>
            <a href={BOOKING_URL} className="flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-sm text-on-accent">
              Book a chat <ArrowUpRight size={14} />
            </a>
          </Magnetic>
          {[
            { href: LINKEDIN_URL, label: "LinkedIn", Icon: LinkedinIcon },
            { href: GITHUB_URL, label: "GitHub", Icon: GithubIcon },
            { href: RESUME_URL, label: "Résumé", Icon: FileText },
          ].map(({ href, label, Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noreferrer"
              aria-label={label}
              data-cursor={label.toLowerCase()}
              className={`grid h-9 w-9 place-items-center rounded-full border text-ctp-subtext1 transition-colors hover:border-accent hover:text-accent ${hair}`}
            >
              <Icon size={15} />
            </a>
          ))}
        </div>
      </div>
    </SpotCard>
  );
}
