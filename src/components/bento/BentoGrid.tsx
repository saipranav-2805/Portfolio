import Reveal from "@/components/motion/Reveal";
import SectionHead from "@/components/sections/SectionHead";
import ClickerCard from "./ClickerCard";
import ConnectCard from "./ConnectCard";
import MapCard from "./MapCard";
import PostsCard from "./PostsCard";
import ThemeCard from "./ThemeCard";

export default function BentoGrid() {
  return (
    <Reveal as="section" id="playground" className="relative flex flex-col gap-[clamp(28px,3.6vw,48px)] px-[var(--gutter)] py-[clamp(64px,9vh,112px)]">
      <SectionHead index="005" label="Playground" lines={["Play", "around."]} aside="live · theme · clock · clicks" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <ThemeCard />
        <ConnectCard />
        <ClickerCard />
        <MapCard />
        <PostsCard />
      </div>
    </Reveal>
  );
}
