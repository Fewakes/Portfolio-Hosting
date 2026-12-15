import About from "@/components/about";
import Contact from "@/components/contact";
import Experience from "@/components/experience";
import Expertise from "@/components/expertise";
import Hero from "@/components/hero";
import TechMarquee from "@/components/marquee";
import Projects from "@/components/projects";
import Toolkit from "@/components/toolkit";

export default function Home() {
  return (
    <main className="relative">
      <Hero />
      <TechMarquee />
      <About />
      <Expertise />
      <Toolkit />
      <Projects />
      <Experience />
      <Contact />
    </main>
  );
}
