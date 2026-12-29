"use client";

import { gsap } from "gsap";
import { ArrowDown, Download, FileText, Mail, MessageCircle } from "lucide-react";
import { useEffect, useLayoutEffect, useRef } from "react";
import InkCanvas from "@/components/fx/InkCanvas";
import { useLenis } from "@/components/motion/SmoothScroll";
import PortalButton from "@/components/portal/PortalButton";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import Magnetic from "@/components/ui/Magnetic";
import { EMAIL, GITHUB_URL, LINKEDIN_URL, RESUME_URL, profile } from "@/data/profile";
import { onIntro } from "@/lib/intro";
import RoomPicture from "./RoomPicture";

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;
const [FIRST, LAST] = [profile.name.slice(0, profile.name.lastIndexOf(" ")), profile.name.slice(profile.name.lastIndexOf(" ") + 1)];

/**
 * The first screen: a picture of my 3D room with my name over it, one paragraph about me, and the links people need.
 * Everything enters once, after the greeting lifts; nothing here is tied to scroll.
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const lenis = useLenis();

  useIso(() => {
    const el = root.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.set("[data-line]", { yPercent: 105 });
      gsap.set("[data-in]", { autoAlpha: 0 });
      gsap.set(".room-picture", { autoAlpha: 0, scale: 1.05, transformOrigin: "70% 40%" });
    }, el);
    const off = onIntro(() =>
      ctx.add(() => {
        gsap
          .timeline({ defaults: { ease: "power2.out" } })
          .to(".room-picture", { autoAlpha: 1, scale: 1, duration: 2, ease: "power3.out" }, 0)
          .to("[data-line]", { yPercent: 0, duration: 1.05, stagger: 0.09, ease: "expo.out" }, 0.15)
          .to("[data-in]", { autoAlpha: 1, duration: 0.8, stagger: 0.12 }, 0.7);
      })
    );
    return () => {
      off();
      ctx.revert();
    };
  }, []);

  const toWork = (e: React.MouseEvent) => {
    e.preventDefault();
    const target = document.querySelector("#work") as HTMLElement | null;
    if (!target) return;
    if (lenis) lenis.scrollTo(target, { duration: 1.4 });
    else target.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="top" ref={root} aria-label="Introduction" className="relative isolate overflow-hidden">
      {/* moving ink behind the words; the room picture fades out on that side so both stay visible */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <InkCanvas className="pointer-events-auto absolute inset-0" />
      </div>
      <RoomPicture />
      <div aria-hidden className="hero-foot pointer-events-none absolute inset-x-0 bottom-0 h-40" />

      <div className="relative flex min-h-[100svh] flex-col justify-end gap-8 px-[var(--gutter)] pb-[clamp(28px,5vh,56px)] pt-[46svh] lg:flex-row lg:items-end lg:justify-between lg:pt-[104px]">
        <div className="flex flex-col gap-[clamp(18px,2.6vh,28px)]">
          <h1 aria-label={profile.name} className="font-display text-[clamp(4.6rem,min(10vw,19svh),12.5rem)] leading-[0.86] text-ctp-text">
            {[FIRST, LAST].map((l) => (
              <span key={l} aria-hidden className="block overflow-hidden pt-[0.04em]">
                <span data-line className="block">
                  {l}
                </span>
              </span>
            ))}
          </h1>

          <p data-in className="max-w-[50ch] text-[clamp(1.06rem,1.35vw,1.3rem)] leading-[1.5] text-ctp-text">
            {profile.heroStatement}
          </p>

          <div data-in className="flex flex-wrap items-center gap-2.5 pt-1">
            <Magnetic strength={0.2}>
              <a href="#work" onClick={toWork} data-cursor="scroll" className="btn-solid">
                See my projects <ArrowDown size={16} />
              </a>
            </Magnetic>
            {/* opens the one-page PDF in a new tab; the arrow beside it downloads it directly */}
            <span className="btn-line !p-0">
              <a href={RESUME_URL} target="_blank" rel="noreferrer" data-cursor="pdf" className="flex h-full items-center gap-2 pl-4 pr-3 transition-colors hover:text-accent">
                <FileText size={15} /> Résumé
              </a>
              <a
                href={RESUME_URL}
                download="Sai-Pranav-Yellaram-Resume.pdf"
                aria-label="Download résumé (PDF)"
                title="Download résumé (PDF)"
                data-cursor="save"
                className="grid h-full place-items-center border-l border-[color-mix(in_srgb,var(--ctp-text)_18%,transparent)] px-3 transition-colors hover:text-accent"
              >
                <Download size={15} />
              </a>
            </span>
            <button type="button" onClick={() => window.dispatchEvent(new CustomEvent("chat:open", { detail: {} }))} className="btn-line">
              <MessageCircle size={15} /> Ask a question
            </button>
            <span className="flex items-center">
              {[
                { href: GITHUB_URL, label: "GitHub", Icon: GithubIcon },
                { href: LINKEDIN_URL, label: "LinkedIn", Icon: LinkedinIcon },
                { href: `mailto:${EMAIL}`, label: "Email", Icon: Mail },
              ].map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("mailto") ? undefined : "_blank"}
                  rel="noreferrer"
                  aria-label={label}
                  data-cursor={label.toLowerCase()}
                  className="grid h-11 w-11 place-items-center text-ctp-text transition-colors hover:text-accent"
                >
                  <Icon size={19} />
                </a>
              ))}
            </span>
          </div>
        </div>

        <div data-in className="room-entry hidden shrink-0 flex-col items-center gap-2 pb-1 text-center lg:flex">
          <PortalButton size={128} />
          <p className="max-w-[20ch] text-[14px] leading-snug text-ctp-text">This room is in 3D. Click to walk around it.</p>
        </div>
      </div>
    </section>
  );
}
