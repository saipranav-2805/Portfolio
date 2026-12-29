"use client";

import { ArrowUpRight, ChevronDown } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { GithubIcon } from "@/components/ui/BrandIcons";
import DemoStatus from "@/components/ui/DemoStatus";
import Reveal from "@/components/motion/Reveal";
import { useLenis } from "@/components/motion/SmoothScroll";
import { projects, type Project } from "@/data/profile";
import SectionHead from "./SectionHead";

const hair = "border-[color-mix(in_srgb,var(--ctp-text)_14%,transparent)]";
const byIndex = (i: string) => projects.find((p) => p.index === i)!;

function Links({ p }: { p: Project }) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {p.links.map((l) =>
        l.label === "Live demo" ? (
          <a key={l.href} href={l.href} target="_blank" rel="noreferrer" data-cursor="live" className="btn-solid">
            Open the demo <ArrowUpRight size={16} />
          </a>
        ) : (
          <a key={l.href} href={l.href} target="_blank" rel="noreferrer" data-cursor="code" className="btn-line">
            <GithubIcon size={16} /> Code
          </a>
        )
      )}
    </div>
  );
}

function Details({ p }: { p: Project }) {
  return (
    <details className={`group border-t ${hair}`}>
      <summary className="flex cursor-pointer list-none items-center justify-between py-4 text-[16px] font-medium text-ctp-text transition-colors hover:text-accent [&::-webkit-details-marker]:hidden">
        How it works
        <ChevronDown size={18} className="transition-transform duration-300 group-open:rotate-180" />
      </summary>
      <div className="flex max-w-[65ch] flex-col gap-3 pb-5 text-[16px] leading-relaxed text-ctp-subtext1">
        <p>{p.problem}</p>
        <p>{p.architecture}</p>
      </div>
    </details>
  );
}

const Results = ({ p }: { p: Project }) => (
  <ul className="flex flex-col gap-2.5 text-[16.5px] leading-relaxed text-ctp-text">
    {p.results?.map((r) => (
      <li key={r} className="max-w-[58ch]">
        {r}
      </li>
    ))}
  </ul>
);

const Stack = ({ p }: { p: Project }) => <p className="text-[14.5px] leading-relaxed text-ctp-subtext0">Made with {p.stack.join(", ")}.</p>;

const PHONE = "(max-width: 639px)";
const subscribePhone = (cb: () => void) => {
  const mq = window.matchMedia(PHONE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
/** Phones get a tall recording of the demo, because the wide one is too small to read there. */
const useIsPhone = () => useSyncExternalStore(subscribePhone, () => window.matchMedia(PHONE).matches, () => false);

/** The recorded demo plays only while it is on screen, and stays a still picture for people who prefer less motion. */
function DemoClip() {
  const video = useRef<HTMLVideoElement>(null);
  const phone = useIsPhone();
  useEffect(() => {
    const v = video.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    }, { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, [phone]);
  return (
    <video
      key={phone ? "phone" : "desk"}
      ref={video}
      src={phone ? "/projects/02-demo-phone.mp4" : "/projects/02-demo.mp4"}
      poster={phone ? "/projects/02-phone.webp" : "/projects/02.webp"}
      width={phone ? 780 : 1800}
      height={phone ? 1240 : 900}
      muted
      loop
      playsInline
      preload="none"
      aria-label="RaktSetu's demo: the search circle grows from 5 to 15 km, five donors accept, two are confirmed, and the family sees only their numbers"
      className="block h-auto w-full"
    />
  );
}

export default function Projects() {
  const lenis = useLenis();

  // The chat's "Open project" button sends `work:open`; other pages link to /#work-NN.
  useEffect(() => {
    const reveal = (index: string) => {
      const el = document.getElementById(`work-${index}`);
      if (!el) return;
      if (lenis) lenis.scrollTo(el, { offset: -90, duration: 1.4 });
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

  const [hirelens, raktsetu] = [byIndex("01"), byIndex("02")];

  return (
    <Reveal as="section" id="work" className="relative flex flex-col gap-[clamp(36px,5vw,72px)] px-[var(--gutter)] pb-[clamp(72px,11vh,140px)] pt-[clamp(72px,11vh,130px)]">
      <SectionHead title="Projects" />

      <article id="work-01" className="grid grid-cols-1 items-start gap-x-[clamp(28px,4vw,64px)] gap-y-7 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <a href={hirelens.links[0].href} target="_blank" rel="noreferrer" data-cursor="live" data-r="rise" className={`shot border ${hair} lg:sticky lg:top-24`}>
          <Image
            src="/projects/01.webp"
            alt="HireLens showing a made-up candidate's result: 8.5 out of 10, shortlisted, with the reasons, six matched skills and two missing ones"
            width={1800}
            height={1149}
            sizes="(max-width: 1023px) 100vw, 60vw"
            className="hidden h-auto w-full sm:block"
          />
          <Image
            src="/projects/01-phone.webp"
            alt="HireLens showing a made-up candidate's result: 8.5 out of 10 and shortlisted, with the reasons"
            width={884}
            height={1252}
            sizes="100vw"
            className="block h-auto w-full sm:hidden"
          />
        </a>
        <div className="flex flex-col gap-6">
          <h3 className="font-display text-[clamp(2.6rem,4.6vw,4.6rem)] leading-[0.9] text-ctp-text">{hirelens.title}</h3>
          <p className="max-w-[46ch] text-[clamp(1.15rem,1.5vw,1.35rem)] leading-[1.45] text-ctp-text">{hirelens.summary}</p>
          <Results p={hirelens} />
          <Links p={hirelens} />
          {hirelens.wake && <DemoStatus index={hirelens.index} />}
          <div>
            <Details p={hirelens} />
            <Link href="/posts/blind-screening-pii-redaction-fastapi" data-cursor="read" className={`group flex items-center justify-between gap-4 border-y ${hair} py-4 text-[16px] font-medium text-ctp-text transition-colors hover:text-accent`}>
              Read how it hides names before scoring
              <ArrowUpRight size={18} className="shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
          <Stack p={hirelens} />
        </div>
      </article>

      <article id="work-02" className="flex flex-col gap-[clamp(24px,3vw,44px)] pt-[clamp(20px,4vw,56px)]">
        <a href={raktsetu.links[0].href} target="_blank" rel="noreferrer" data-cursor="live" data-r="rise" className={`shot border ${hair}`}>
          <DemoClip />
        </a>
        <div className="grid grid-cols-1 gap-x-[clamp(28px,4vw,64px)] gap-y-6 lg:grid-cols-2">
          <div className="flex flex-col gap-6">
            <h3 className="font-display text-[clamp(2.6rem,4.6vw,4.6rem)] leading-[0.9] text-ctp-text">{raktsetu.title}</h3>
            <p className="max-w-[46ch] text-[clamp(1.15rem,1.5vw,1.35rem)] leading-[1.45] text-ctp-text">{raktsetu.summary}</p>
            <Links p={raktsetu} />
            {raktsetu.wake && <DemoStatus index={raktsetu.index} />}
          </div>
          <div className="flex flex-col gap-6 lg:pt-2">
            <Results p={raktsetu} />
            <div className={`border-b ${hair}`}>
              <Details p={raktsetu} />
            </div>
            <Stack p={raktsetu} />
          </div>
        </div>
      </article>

      <div className="grid grid-cols-1 gap-x-[clamp(28px,4vw,64px)] gap-y-12 pt-[clamp(20px,4vw,56px)] md:grid-cols-2">
        {["03", "04"].map(byIndex).map((p) => (
          <article key={p.index} id={`work-${p.index}`} className={`flex flex-col gap-4 border-t ${hair} pt-6`}>
            <h3 className="font-display text-[clamp(2rem,3vw,2.8rem)] leading-[0.95] text-ctp-text">{p.title}</h3>
            <p className="max-w-[56ch] text-[17px] leading-relaxed text-ctp-subtext1">{p.summary}</p>
            <Stack p={p} />
            <Links p={p} />
            {p.wake && <DemoStatus index={p.index} />}
          </article>
        ))}
      </div>
    </Reveal>
  );
}
