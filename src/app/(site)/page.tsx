import Hero from "@/components/hero/Hero";
import Capabilities from "@/components/sections/Capabilities";
import Projects from "@/components/sections/Projects";
import BentoGrid from "@/components/bento/BentoGrid";
import Footer from "@/components/sections/Footer";

export default function Home() {
  return (
    <>
      <Hero />
      <Capabilities />
      <Projects />
      <BentoGrid />
      <Footer />
    </>
  );
}
