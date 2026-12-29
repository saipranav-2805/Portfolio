"use client";

import { gsap } from "gsap";
import { ArrowDownRight, Download, FileText, Mail } from "lucide-react";
import { useEffect, useLayoutEffect, useRef } from "react";
import AskAI from "@/components/chat/AskAI";
import InkCanvas from "@/components/fx/InkCanvas";
import { useLenis } from "@/components/motion/SmoothScroll";
import PortalButton from "@/components/portal/PortalButton";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import Magnetic from "@/components/ui/Magnetic";
import { EMAIL, GITHUB_URL, LINKEDIN_URL, RESUME_URL, profile } from "@/data/profile";
import { onIntro } from "@/lib/intro";

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;
const hair = "border-[color-mix(in_srgb,var(--ctp-text)_12%,transparent)]";

/** The stack a recruiter scans for, in plain sight. */
// Straight from the résumé's Technical Skills, so the two never disagree.
const CORE_STACK = ["Java", "Python", "TypeScript", "Node.js", "Express.js", "FastAPI", "React", "MongoDB", "RAG", "LangGraph"];

/**
 * The first screen: who I am, what I build, my stack and education.
 * Everything enters once, after the preloader lifts; nothing here is tied to scroll.
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const lenis = useLenis();

  useIso(() => {
    const el = root.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.set("[data-line]", { yPercent: 108 });
      gsap.set("[data-in]", { autoAlpha: 0, y: 22 });
      gsap.set("[data-portal]", { scale: 0.6, autoAlpha: 0 });
    }, el);

    const off = onIntro(() =>
      ctx.add(() => {
        gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .to("[data-line]", { yPercent: 0, duration: 1.05, stagger: 0.09, ease: "expo.out" }, 0.1)
          .to("[data-in]", { autoAlpha: 1, y: 0, duration: 0.85, stagger: 0.055 }, 0.25)
          .to("[data-portal]", { scale: 1, autoAlpha: 1, duration: 1.1, ease: "back.out(1.6)" }, 0.6);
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
    if (lenis) lenis.scrollTo(target, { duration: 1.4, offset: -40 });
    else target.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="top" ref={root} aria-label="Introduction" className="relative">
      {/* ink field behind the first screen, faded on the text side so it never fights the copy */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[100svh] overflow-hidden">
        <InkCanvas className="pointer-events-auto absolute inset-0" />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(100deg, color-mix(in srgb, var(--ctp-base) 92%, transparent) 30%, color-mix(in srgb, var(--ctp-base) 55%, transparent) 62%, transparent 100%), linear-gradient(to top, var(--ctp-base), transparent 32%)",
          }}
        />
      </div>

      <div className="relative z-10 flex min-h-[100svh] flex-col justify-center px-[var(--gutter)] pb-[clamp(18px,3vh,32px)] pt-[clamp(104px,15vh,150px)]">
        <div className="grid grid-cols-1 items-end gap-x-[5vw] gap-y-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.8fr)]">
          {/* who + what */}
          <div className="flex flex-col gap-6">
            <h1 aria-label={profile.name} className="font-display text-[clamp(2.7rem,5.6vw,5.6rem)] leading-[0.98] tracking-[-0.035em] text-[var(--ctp-text)]">
              <span aria-hidden className="block overflow-hidden pb-[0.08em]">
                <span data-line className="block">
                  Sai Pranav
                </span>
              </span>
              <span aria-hidden className="block overflow-hidden pb-[0.08em]">
                <span data-line className="block">
                  Yellaram
                </span>
              </span>
            </h1>

            <p data-in className="max-w-[46ch] text-[clamp(1.08rem,1.4vw,1.32rem)] leading-[1.5] text-[var(--ctp-subtext1)]">
              {profile.heroStatement}
            </p>

            <p data-in className="max-w-[60ch] text-[14px] leading-relaxed text-ctp-subtext0">{CORE_STACK.join(", ")}</p>

            <div data-in className="flex flex-wrap items-center gap-2.5 pt-1">
              <Magnetic strength={0.25}>
                <a
                  href="#work"
                  onClick={toWork}
                  data-cursor="scroll"
                  className="flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 text-[14px] font-medium text-on-accent"
                >
                  See my work <ArrowDownRight size={16} />
                </a>
              </Magnetic>
              {/* opens the one-page PDF in a new tab; the arrow beside it downloads it directly */}
              <span className={`flex items-stretch overflow-hidden rounded-full border transition-colors hover:border-[var(--accent)] ${hair}`}>
                <a
                  href={RESUME_URL}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="pdf"
                  className="flex items-center gap-2 py-2.5 pl-4 pr-3 text-[14px] text-[var(--ctp-text)] transition-colors hover:text-[var(--accent)]"
                >
                  <FileText size={15} /> Résumé
                </a>
                <a
                  href={RESUME_URL}
                  download="Sai-Pranav-Yellaram-Resume.pdf"
                  aria-label="Download résumé (PDF)"
                  title="Download résumé (PDF)"
                  data-cursor="save"
                  className={`grid place-items-center border-l px-3 text-[var(--ctp-subtext1)] transition-colors hover:text-[var(--accent)] ${hair}`}
                >
                  <Download size={15} />
                </a>
              </span>
              <AskAI variant="glass" label="Ask my AI" />
              <span className="mx-1 hidden h-5 w-px bg-[color-mix(in_srgb,var(--ctp-text)_14%,transparent)] sm:block" />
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
                  className="glass grid h-10 w-10 place-items-center rounded-full text-[var(--ctp-subtext1)] transition-colors hover:text-[var(--accent)]"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* education + the door to the room */}
          <aside data-in aria-label="Education and certifications" className="glass flex flex-col gap-5 rounded-[26px] p-6">
            <dl className="flex flex-col gap-4 text-[14.5px] leading-snug">
              <div className="flex flex-col gap-1">
                <dt className="text-[13px] text-ctp-subtext0">Education</dt>
                <dd className="text-[var(--ctp-text)]">B.Tech in Computer Science, VIT-AP. Graduating 2027, CGPA 8.79/10.</dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="text-[13px] text-ctp-subtext0">Certifications</dt>
                <dd className="text-[var(--ctp-text)]">Oracle Java Foundations. AWS Academy Cloud Foundations and Cloud Architecting.</dd>
              </div>
            </dl>
            <div className={`room-entry flex items-center gap-4 border-t pt-4 ${hair}`}>
              <div data-portal className="shrink-0">
                <PortalButton size={104} />
              </div>
              <p className="text-[13.5px] leading-snug text-ctp-subtext0">You can also see these projects inside a 3D room I made.</p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
