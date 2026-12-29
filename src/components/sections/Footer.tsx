"use client";

import { ArrowUp, Check, Copy, FileText, MessageCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import Reveal from "@/components/motion/Reveal";
import { useLenis } from "@/components/motion/SmoothScroll";
import { EMAIL, GITHUB_URL, LINKEDIN_URL, RESUME_URL, profile } from "@/data/profile";
import { useClock } from "@/hooks/useClock";
import SectionHead from "./SectionHead";

/** Contact: one sentence, my email address set as wide as the page, and the other ways to reach me. */
export default function Footer() {
  const lenis = useLenis();
  const { time } = useClock(profile.location.timeZone);
  const [copied, setCopied] = useState(false);
  const row = useRef<HTMLDivElement>(null);
  const mail = useRef<HTMLAnchorElement>(null);
  const [name, domain] = EMAIL.split("@");

  // Set the address edge to edge. On phones it breaks after the name so the letters stay large.
  useEffect(() => {
    const el = mail.current!;
    const fit = () => {
      el.style.fontSize = "100px";
      el.style.fontSize = `${Math.floor((row.current!.clientWidth / el.getBoundingClientRect().width) * 1000) / 10}px`;
    };
    fit();
    document.fonts?.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(row.current!);
    return () => ro.disconnect();
  }, []);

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
    <Reveal as="footer" id="contact" className="relative flex flex-col gap-[clamp(24px,3vw,40px)] px-[var(--gutter)] pb-24 pt-[clamp(72px,11vh,130px)]">
      <SectionHead title="Contact" />
      <p className="max-w-[46ch] text-[clamp(1.15rem,1.5vw,1.35rem)] leading-[1.5] text-ctp-text">{profile.availability}</p>

      <div ref={row} className="w-full overflow-hidden">
        <a ref={mail} href={`mailto:${EMAIL}`} data-cursor="write" className="mail-link inline-block whitespace-nowrap font-display leading-[1.08] text-accent" style={{ fontSize: "8vw" }}>
          {name}
          <br className="md:hidden" />@{domain}
        </a>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button type="button" onClick={copy} className="btn-solid">
          {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? "Copied" : "Copy email"}
        </button>
        <a href={LINKEDIN_URL} target="_blank" rel="noreferrer" className="btn-line">
          <LinkedinIcon size={16} /> LinkedIn
        </a>
        <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="btn-line">
          <GithubIcon size={16} /> GitHub
        </a>
        <a href={RESUME_URL} target="_blank" rel="noreferrer" className="btn-line">
          <FileText size={16} /> Résumé
        </a>
        <button type="button" onClick={() => window.dispatchEvent(new CustomEvent("chat:open", { detail: {} }))} className="btn-line">
          <MessageCircle size={16} /> Ask a question
        </button>
      </div>

      <div className="mt-[clamp(28px,5vw,72px)] flex items-center justify-between gap-4 border-t border-[color-mix(in_srgb,var(--ctp-text)_14%,transparent)] pt-5 text-[14.5px] text-ctp-subtext1">
        <span>
          © {profile.copyrightYear} {profile.name}
        </span>
        <span className="flex items-center gap-4">
          <span className="hidden tabular-nums sm:inline">
            {time.slice(0, 5)} in {profile.location.city}
          </span>
          <button
            type="button"
            aria-label="Back to top"
            data-cursor="top"
            onClick={() => (lenis ? lenis.scrollTo(0, { duration: 1.6 }) : window.scrollTo({ top: 0, behavior: "smooth" }))}
            className="grid h-11 w-11 place-items-center rounded-[10px] border border-[color-mix(in_srgb,var(--ctp-text)_18%,transparent)] transition-colors hover:border-accent hover:text-accent"
          >
            <ArrowUp size={17} />
          </button>
        </span>
      </div>
    </Reveal>
  );
}
