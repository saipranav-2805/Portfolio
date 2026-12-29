"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ArrowUp, ArrowUpRight, FileText, Mail } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import { useEffect, useRef } from "react";
import {
  BOOKING_URL,
  EMAIL,
  GITHUB_URL,
  LINKEDIN_URL,
  RESUME_URL,
  profile,
} from "@/data/profile";
import { useClock } from "@/hooks/useClock";
import Magnetic from "@/components/ui/Magnetic";
import { useLenis } from "@/components/motion/SmoothScroll";
import { usePortal } from "@/components/portal/PortalProvider";
import Reveal from "@/components/motion/Reveal";

gsap.registerPlugin(ScrollTrigger);
const hair = "border-[color-mix(in_srgb,var(--ctp-text)_12%,transparent)]";

/** Big "Contact me →" rows on the right of the footer card. */
function ArrowRow({ title, sub, href, onClick, external }: { title: string; sub: string; href: string; onClick?: (e: React.MouseEvent) => void; external?: boolean }) {
  return (
    <a
      href={href}
      onClick={onClick}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      className={`group flex items-center justify-between gap-6 border-b py-4 last:border-b-0 ${hair}`}
    >
      <span className="flex flex-col gap-1">
        <span className="text-[clamp(1.15rem,1.6vw,1.45rem)] font-semibold tracking-[-0.01em] text-ctp-text">{title}</span>
        <span className="text-[13px] text-ctp-subtext0">{sub}</span>
      </span>
      <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border text-accent transition-all duration-500 group-hover:border-accent group-hover:bg-accent group-hover:text-on-accent ${hair}`}>
        <ArrowRight size={18} className="transition-transform duration-500 group-hover:-rotate-45" />
      </span>
    </a>
  );
}

export default function Footer() {
  const wrap = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const { go } = usePortal();
  const { time } = useClock(profile.location.timeZone);

  // Fit the wordmark edge to edge inside the card; its letters rise once when the footer arrives.
  useEffect(() => {
    const el = word.current!;
    const fit = () => {
      el.style.fontSize = "100px";
      const w = el.scrollWidth;
      const fs = (wrap.current!.clientWidth / w) * 100 * 0.985;
      el.style.fontSize = `${fs}px`;
      // cropped just under the baseline by the card's bottom edge
      wrap.current!.style.height = `${fs * 0.7}px`;
      ScrollTrigger.refresh();
    };
    fit();
    document.fonts?.ready.then(fit);
    window.addEventListener("resize", fit);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      if (reduced) return;
      gsap.set("[data-letter]", { yPercent: 100 });
      ScrollTrigger.create({
        trigger: wrap.current,
        start: "top 92%",
        once: true,
        onEnter: () => gsap.to("[data-letter]", { yPercent: 0, duration: 1.1, stagger: 0.045, ease: "expo.out" }),
      });
    }, wrap);
    return () => {
      window.removeEventListener("resize", fit);
      ctx.revert();
    };
  }, []);

  const jump = (sel: string) => (e: React.MouseEvent) => {
    const t = document.querySelector(sel) as HTMLElement | null;
    if (!t) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(t, { duration: 1.6 });
    else t.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <Reveal as="footer" id="contact" className="relative overflow-hidden">
      {/* CTA */}
      <div className="flex flex-col gap-10 px-[var(--gutter)] pb-[clamp(56px,9vh,110px)] pt-[clamp(64px,9vh,112px)]">
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.28em] text-ctp-subtext0">
          <span className="overflow-hidden">
            <span data-r="mask" className="block">
              (006) Contact
            </span>
          </span>
          <span className="overflow-hidden">
            <span data-r="mask" className="block">
              {profile.availability.split(".")[0]}
            </span>
          </span>
        </div>
        <span
          data-r="line"
          className="block h-px w-full bg-[color-mix(in_srgb,var(--ctp-text)_14%,transparent)]"
        />
        <div className="flex flex-col items-start justify-between gap-10 md:flex-row md:items-end">
          <h2 className="font-display text-[clamp(3rem,8vw,8rem)] leading-[0.86] tracking-[-0.035em] text-ctp-text">
            <span className="block overflow-hidden pb-[0.06em]">
              <span data-r="mask" className="block">
                Have a role
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.06em]">
              <span data-r="mask" className="block italic text-accent">
                in mind?
              </span>
            </span>
          </h2>
          <div data-r="rise">
            <Magnetic strength={0.35}>
              <a
                href={BOOKING_URL}
                data-cursor="hide"
                className="group relative grid h-[clamp(120px,13vw,170px)] w-[clamp(120px,13vw,170px)] place-items-center rounded-full bg-accent text-on-accent"
              >
                <span className="flex flex-col items-center gap-1 font-mono text-[11px] uppercase tracking-[0.2em]">
                  <ArrowUpRight
                    size={28}
                    className="transition-transform duration-500 group-hover:rotate-45"
                  />
                  Let&apos;s talk
                </span>
              </a>
            </Magnetic>
          </div>
        </div>
      </div>

      {/* footer card */}
      <div className="px-[var(--gutter)]">
        <div data-r="rise" className={`relative overflow-hidden rounded-[28px] border bg-[color-mix(in_srgb,var(--ctp-mantle)_80%,transparent)] ${hair}`}>
          <div className="grid grid-cols-1 gap-x-10 gap-y-10 p-[clamp(24px,4vw,56px)] md:grid-cols-2 lg:grid-cols-[1.3fr_0.7fr_1fr_1.05fr]">
            <p className="max-w-[16ch] text-[clamp(1.5rem,2.2vw,2rem)] font-semibold leading-[1.15] tracking-[-0.02em] text-ctp-text">
              Where <span className="text-accent">backend rigor</span> &amp; <span className="text-ctp-sky">applied AI</span> meet.
            </p>

            <nav aria-label="Explore" className="flex flex-col gap-4">
              <span className="text-[1.05rem] font-semibold text-accent">Explore</span>
              <ul className="flex flex-col gap-2.5 text-[15px] text-ctp-text">
                {[
                  ["Home", "#top"],
                  ["What I do", "#capabilities"],
                  ["Work", "#work"],
                  ["Playground", "#playground"],
                ].map(([label, href]) => (
                  <li key={href}>
                    <a href={href} onClick={jump(href)} className="transition-colors hover:text-accent">
                      {label}
                    </a>
                  </li>
                ))}
                <li className="room-entry">
                  <a
                    href="/room"
                    onClick={(e) => {
                      e.preventDefault();
                      go("/room", { x: e.clientX, y: e.clientY });
                    }}
                    className="transition-colors hover:text-accent"
                  >
                    3D Room
                  </a>
                </li>
              </ul>
            </nav>

            <nav aria-label="Follow me" className="flex flex-col gap-4">
              <span className="text-[1.05rem] font-semibold text-ctp-sky">Follow me</span>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-3 text-[15px] text-ctp-text">
                {[
                  { label: "LinkedIn", href: LINKEDIN_URL, Icon: LinkedinIcon, bg: "#0a66c2", fg: "#fff" },
                  { label: "GitHub", href: GITHUB_URL, Icon: GithubIcon, bg: "var(--ctp-text)", fg: "var(--ctp-crust)" },
                  { label: "Email", href: `mailto:${EMAIL}`, Icon: Mail, bg: "var(--accent)", fg: "var(--ctp-crust)" },
                  { label: "Résumé", href: RESUME_URL, Icon: FileText, bg: "var(--ctp-mauve)", fg: "var(--ctp-crust)" },
                ].map(({ label, href, Icon, bg, fg }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target={href.startsWith("mailto") ? undefined : "_blank"}
                      rel="noreferrer"
                      className="group flex items-center gap-2.5 transition-colors hover:text-accent"
                    >
                      <span className="grid h-8 w-8 place-items-center rounded-full transition-transform duration-500 group-hover:scale-110" style={{ background: bg, color: fg }}>
                        <Icon size={15} />
                      </span>
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="flex flex-col">
              <ArrowRow title="Contact me" sub="Say hello by email" href={BOOKING_URL} />
              <ArrowRow
                title="Ask my AI"
                sub="It knows my projects and stack"
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  window.dispatchEvent(new CustomEvent("chat:open"));
                }}
              />
            </div>
          </div>

          {/* giant wordmark, cropped by the card edge */}
          <div ref={wrap} className="relative overflow-hidden">
            <div
              ref={word}
              aria-hidden
              className="absolute left-1/2 top-0 flex -translate-x-1/2 whitespace-nowrap font-sans font-extrabold leading-[0.82] tracking-[-0.055em] text-ctp-text"
              style={{ fontSize: "24vw" }}
            >
              {profile.wordmark.split("").map((c, i) => (
                <span key={i} data-letter className="inline-block">
                  {c}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* bottom line */}
      <div className="flex flex-col gap-3 px-[var(--gutter)] py-6 text-[14px] text-ctp-subtext1 sm:flex-row sm:items-center sm:justify-between">
        <span>
          <span className="font-semibold text-ctp-text">{profile.wordmark}</span> ©{profile.copyrightYear} · Built with Next.js, GSAP &amp; Three.js, with Claude as AI assistant
        </span>
        <span className="flex items-center gap-4">
          <span className="tabular-nums">
            {profile.location.city}, India · {time.slice(0, 5)} <span className="text-accent">{profile.location.tzLabel}</span>
          </span>
          <button
            type="button"
            aria-label="Back to top"
            data-cursor="top"
            onClick={() => (lenis ? lenis.scrollTo(0, { duration: 1.6 }) : window.scrollTo({ top: 0, behavior: "smooth" }))}
            className={`group grid h-9 w-9 place-items-center rounded-full border transition-colors hover:border-accent hover:bg-accent hover:text-on-accent ${hair}`}
          >
            <ArrowUp size={15} className="transition-transform duration-500 group-hover:-translate-y-0.5" />
          </button>
        </span>
      </div>
    </Reveal>
  );
}
