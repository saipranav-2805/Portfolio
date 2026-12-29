import Image from "next/image";
import ClickerCard from "@/components/bento/ClickerCard";
import MapCard from "@/components/bento/MapCard";
import ThemeCard from "@/components/bento/ThemeCard";
import Reveal from "@/components/motion/Reveal";
import SectionHead from "./SectionHead";

/** Who I am, in plain sentences, then where I live, the site's colours and the shared click counter. */
export default function About() {
  return (
    <Reveal as="section" id="about" className="relative flex flex-col gap-[clamp(28px,4vw,56px)] px-[var(--gutter)] py-[clamp(72px,11vh,130px)]">
      <SectionHead title="About" />
      <div className="grid grid-cols-1 items-start gap-x-[clamp(28px,5vw,80px)] gap-y-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="flex max-w-[60ch] flex-col gap-5 text-[clamp(1.1rem,1.45vw,1.3rem)] leading-[1.6] text-ctp-text">
          <p>I&apos;m in the last year of my B.Tech in Computer Science at VIT-AP University. I graduate in 2027, and my CGPA is 8.79 out of 10.</p>
          <p>I passed Oracle&apos;s Java Foundations exam in July 2026. I also have AWS Academy badges in Cloud Foundations and Cloud Architecting.</p>
          <p>
            Away from the laptop, I play football on weekends and never miss a Real Madrid night. I like Christopher Nolan&apos;s films, play a bit of acoustic guitar, and build small things with a
            Raspberry Pi. That&apos;s why the 3D room looks the way it does.
          </p>
        </div>
        <div data-r="rise" className="relative aspect-[4/3] overflow-hidden rounded-[14px] lg:aspect-[5/4]">
          <Image
            src="/room/corner.webp"
            alt="A corner of the 3D room: a white Madrid football shirt on the wall above an acoustic guitar and a football"
            fill
            sizes="(max-width: 1023px) 100vw, 45vw"
            className="object-cover"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <MapCard />
        <ThemeCard />
        <ClickerCard />
      </div>
    </Reveal>
  );
}
