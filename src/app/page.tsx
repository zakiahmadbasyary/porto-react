import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Experience } from "@/components/sections/Experience";
import { Expertise } from "@/components/sections/Expertise";
import { Hero } from "@/components/sections/Hero";
import { Playground } from "@/components/sections/Playground";
import { SelectedWorks } from "@/components/sections/SelectedWorks";

export default function HomePage() {
  return (
    <>
      <Hero />
      <SelectedWorks />
      <About />
      <Expertise />
      <Experience />
      <Playground />
      <Contact />
    </>
  );
}
