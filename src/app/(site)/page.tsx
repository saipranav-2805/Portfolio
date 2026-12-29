import Hero from "@/components/hero/Hero";
import Projects from "@/components/sections/Projects";
import Capabilities from "@/components/sections/Capabilities";
import About from "@/components/sections/About";
import Footer from "@/components/sections/Footer";

export default function Home() {
  return (
    <>
      <Hero />
      <Projects />
      <Capabilities />
      <About />
      <Footer />
    </>
  );
}
