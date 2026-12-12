"use client";

import { gsap } from "gsap";
import { ArrowDownRight, ArrowUpRight, Download, FileText, Mail } from "lucide-react";
import { useEffect, useLayoutEffect, useRef } from "react";
import AskAI from "@/components/chat/AskAI";
import InkCanvas from "@/components/fx/InkCanvas";
import { useLenis } from "@/components/motion/SmoothScroll";
import Reveal from "@/components/motion/Reveal";
import PortalButton from "@/components/portal/PortalButton";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import Magnetic from "@/components/ui/Magnetic";
import { EMAIL, GITHUB_URL, LINKEDIN_URL, RESUME_URL, profile, projects, snapshot, techStack } from "@/data/profile";
import { useClock } from "@/hooks/useClock";
import { onIntro } from "@/lib/intro";

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;
const hair = "border-[color-mix(in_srgb,var(--ctp-text)_12%,transparent)]";

/** The stack a recruiter scans for, in plain sight. */
// Straight from the résumé's Technical Skills, so the two never disagree.
const CORE_STACK = ["Java", "Python", "TypeScript", "Node.js", "Express.js", "FastAPI", "React", "MongoDB", "RAG", "LangGraph", "Docker"];

/** "*word*" → italic display + accent. */
export function Em({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*[^*]+\*)/g).map((p, i) =>
        p.startsWith("*") ? (
          <em key={i} className="font-display text-[1.08em] italic text-[var(--accent)]">
            {p.slice(1, -1)}
          </em>
        ) : (
          <span key={i}>{p}</span>
        )
      )}
    </>
  );
}

const fmt = (v: number, d: number) => v.toFixed(d);

/**
 * The first screen: who I am, what I build, whether I'm available, my stack and proof — all above the fold.
 * Everything enters once, after the preloader lifts; nothing here is tied to scroll.
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const { time } = useClock(profile.location.timeZone);
  const lenis = useLenis();

  useIso(() => {
    const el = root.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const counts = gsap.utils.toArray<HTMLElement>("[data-count]", el);
    const setCounts = (p: number) =>
      counts.forEach((n) => (n.textContent = fmt(parseFloat(n.dataset.count!) * p, parseInt(n.dataset.decimals ?? "0", 10))));

    const ctx = gsap.context(() => {
      gsap.set("[data-line]", { yPercent: 108 });
      gsap.set("[data-in]", { autoAlpha: 0, y: 22 });
      gsap.set("[data-portal]", { scale: 0.6, autoAlpha: 0 });
      setCounts(0);
    }, el);

    const off = onIntro(() =>
      ctx.add(() => {
        const n = { p: 0 };
        gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .to("[data-line]", { yPercent: 0, duration: 1.05, stagger: 0.09, ease: "expo.out" }, 0.1)
          .to("[data-in]", { autoAlpha: 1, y: 0, duration: 0.85, stagger: 0.055 }, 0.25)
          .to("[data-portal]", { scale: 1, autoAlpha: 1, duration: 1.1, ease: "back.out(1.6)" }, 0.6)
          .to(n, { p: 1, duration: 1.6, ease: "power2.out", onUpdate: () => setCounts(n.p) }, 0.55);
      })
    );

    return () => {
      off();
      ctx.revert();
      setCounts(1);
    };
  }, []);

  const toWork = (e: React.MouseEvent) => {
    e.preventDefault();
    const target = document.querySelector("#work") as HTMLElement | null;
    if (!target) return;
    if (lenis) lenis.scrollTo(target, { duration: 1.4, offset: -40 });
    else target.scrollIntoView({ behavior: "smooth" });
  };

  const flagship = snapshot.flagship
    .map((i) => projects.find((p) => p.index === i))
    .filter((p): p is (typeof projects)[number] => Boolean(p));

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

      <div className="relative z-10 flex min-h-[100svh] flex-col justify-between gap-10 px-[var(--gutter)] pb-[clamp(18px,3vh,32px)] pt-[clamp(104px,15vh,150px)]">
        <div className="grid grid-cols-1 items-end gap-x-[5vw] gap-y-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.8fr)]">
          {/* who + what */}
          <div className="flex flex-col gap-6">
            <span data-in className="glass inline-flex w-fit items-center gap-2.5 rounded-full px-3.5 py-1.5 text-[13px] text-[var(--ctp-text)]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inset-0 animate-ping rounded-full bg-[var(--ctp-green)] opacity-60" />
                <span className="relative h-2 w-2 rounded-full bg-[var(--ctp-green)]" />
              </span>
              {snapshot.status} · graduating 2027
            </span>

            <h1 aria-label={`Hey, I'm ${profile.name}`} className="font-display text-[clamp(2.7rem,5.6vw,5.6rem)] leading-[0.98] tracking-[-0.035em] text-[var(--ctp-text)]">
              <span aria-hidden className="block overflow-hidden pb-[0.06em]">
                <span data-line className="block">
                  Hey, I&apos;m <em className="italic text-[var(--accent)]">Sai Pranav</em>
                </span>
              </span>
              <span aria-hidden className="block overflow-hidden pb-[0.08em]">
                <span data-line className="block">
                  Yellaram<span className="text-[var(--accent)]">.</span>
                </span>
              </span>
            </h1>

            <p data-in className="font-mono text-[12px] uppercase tracking-[0.18em] text-ctp-subtext0">
              {profile.headline.split(" • ").join("  /  ")}
            </p>

            <p data-in className="max-w-[46ch] text-[clamp(1.08rem,1.4vw,1.32rem)] leading-[1.5] text-[var(--ctp-subtext1)]">
              <Em text={profile.heroStatement} />
            </p>

            <ul data-in aria-label="Core stack" className="flex max-w-[60ch] flex-wrap gap-1.5">
              {CORE_STACK.map((t) => (
                <li key={t} className={`rounded-full border px-2.5 py-1 font-mono text-[11.5px] text-[var(--ctp-subtext1)] ${hair}`}>
                  {t}
                </li>
              ))}
            </ul>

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

          {/* right now + the door to the room */}
          <aside data-in aria-label="Right now" className="glass flex flex-col gap-5 rounded-[26px] p-6">
            <div className="flex items-baseline justify-between gap-4">
              <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-[var(--accent)]">Right now</span>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ctp-subtext0 tabular-nums">
                {profile.location.city} · {time.slice(0, 5)} {profile.location.tzLabel}
              </span>
            </div>
            <dl className="flex flex-col gap-3.5">
              {snapshot.now.map((n) => (
                <div key={n.k} className="grid grid-cols-[4.6rem_1fr] gap-3">
                  <dt className="pt-0.5 font-mono text-[10px] uppercase tracking-[0.2em] text-ctp-subtext0">{n.k}</dt>
                  <dd className="text-[14.5px] leading-snug text-[var(--ctp-text)]">{n.v}</dd>
                </div>
              ))}
              <div className="grid grid-cols-[4.6rem_1fr] gap-3">
                <dt className="pt-0.5 font-mono text-[10px] uppercase tracking-[0.2em] text-ctp-subtext0">Certified</dt>
                <dd className="text-[14.5px] leading-snug text-[var(--ctp-text)]">Oracle Java · AWS Cloud Architecting</dd>
              </div>
            </dl>
            <div className={`room-entry flex items-center gap-4 border-t pt-4 ${hair}`}>
              <div data-portal className="shrink-0">
                <PortalButton size={104} />
              </div>
              <p className="text-[13.5px] leading-snug text-ctp-subtext0">
                Prefer something playful? <span className="text-[var(--ctp-text)]">Step into my 3D studio</span> — the same work, on a monitor in a late-night room.
              </p>
            </div>
          </aside>
        </div>

        {/* proof */}
        <div data-in className={`grid grid-cols-2 border-y lg:grid-cols-4 ${hair}`}>
          {snapshot.stats.map((s, i) => (
            <div
              key={s.label}
              className={`flex flex-col gap-1 py-[clamp(12px,2vh,20px)] ${i % 2 ? "pl-4 lg:pl-6" : "pr-4 lg:pr-6"} ${
                i > 0 ? `lg:border-l lg:pl-6 ${hair}` : ""
              } ${i % 2 ? `border-l ${hair}` : ""} ${i > 1 ? `border-t lg:border-t-0 ${hair}` : ""}`}
            >
              <span className="flex items-baseline gap-1 font-display text-[clamp(2.2rem,3.8vw,3.6rem)] leading-[0.9] tracking-[-0.03em] text-[var(--ctp-text)]">
                <span data-count={s.value} data-decimals={s.decimals} className="tabular-nums">
                  {fmt(s.value, s.decimals)}
                </span>
                <span className="text-[0.5em] italic text-[var(--accent)]">{s.suffix}</span>
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--ctp-text)]">{s.label}</span>
              <span className="text-[12px] text-ctp-subtext0">{s.note}</span>
            </div>
          ))}
        </div>
      </div>

      {/* the rest of the 20-second read, right under the fold */}
      <Reveal id="snapshot" className="relative z-10 grid grid-cols-1 gap-x-10 gap-y-8 px-[var(--gutter)] pb-[clamp(40px,7vh,80px)] pt-[clamp(18px,3vh,32px)] lg:grid-cols-[1.35fr_1fr]">
        <div className="flex flex-col">
          <span data-r="rise" className="mb-2 font-mono text-[10px] uppercase tracking-[0.28em] text-ctp-subtext0">
            Flagship work
          </span>
          {flagship.map((p) => {
            const link = p.links.find((l) => l.label === "Live demo") ?? p.links[0];
            return (
              <a
                key={p.index}
                data-r="rise"
                href={link.href}
                target="_blank"
                rel="noreferrer"
                data-cursor={link.label === "Live demo" ? "live" : "code"}
                className={`snap-row group grid grid-cols-[2.2rem_1fr_auto] items-center gap-x-3 border-t py-[clamp(10px,1.6vh,16px)] ${hair}`}
              >
                <span className="font-mono text-[11px] text-[var(--accent)]">{p.index}</span>
                <span className="flex min-w-0 flex-col gap-1.5 sm:flex-row sm:items-baseline sm:gap-3">
                  <span className="truncate font-display text-[clamp(1.3rem,1.9vw,1.75rem)] italic leading-none text-[var(--ctp-text)]">{p.title.split(" — ")[0]}</span>
                  <span className="truncate text-[13.5px] text-ctp-subtext0">{p.tagline}</span>
                </span>
                <span className="flex items-center gap-1.5">
                  {p.metric && <span className="hidden font-display text-[1.15rem] italic text-[var(--accent)] md:inline">{p.metric.value}</span>}
                  <ArrowUpRight
                    size={16}
                    className="ml-1 text-ctp-overlay1 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent)]"
                  />
                </span>
              </a>
            );
          })}
        </div>

        <dl className="flex flex-col gap-3 text-[13.5px] leading-snug">
          <span data-r="rise" className="mb-1 font-mono text-[10px] uppercase tracking-[0.28em] text-ctp-subtext0">
            Toolkit
          </span>
          {Object.entries(techStack).map(([k, v]) => (
            <div key={k} data-r="rise" className="grid grid-cols-[7rem_1fr] gap-x-4">
              <dt className="pt-0.5 font-mono text-[10px] uppercase tracking-[0.2em] text-ctp-subtext0">{k.replace(" & ", " / ")}</dt>
              <dd className="text-[var(--ctp-subtext1)]">{v.join(" · ")}</dd>
            </div>
          ))}
          <div data-r="rise" className="grid grid-cols-[7rem_1fr] gap-x-4">
            <dt className="pt-0.5 font-mono text-[10px] uppercase tracking-[0.2em] text-ctp-subtext0">Education</dt>
            <dd className="text-[var(--ctp-subtext1)]">
              B.Tech CSE, VIT-AP · {profile.education.detail.split(" · ").slice(1).join(" · ")}
            </dd>
          </div>
        </dl>
      </Reveal>
    </section>
  );
}
