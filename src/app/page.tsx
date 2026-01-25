"use client";

import Navigation from "@/components/Navigation";
import HeroSection from "@/components/hero/HeroSection";
import AboutSection from "@/components/sections/AboutSection";
import ResearchSection from "@/components/sections/ResearchSection";
import ProjectsSection from "@/components/sections/ProjectsSection";
import SkillsSection from "@/components/sections/SkillsSection";
import EducationSection from "@/components/sections/EducationSection";
import ExperienceSection from "@/components/sections/ExperienceSection";
import VisionSection from "@/components/sections/VisionSection";
import Footer from "@/components/sections/Footer";

export default function Home() {
  return (
    <main>
      <Navigation />
      <HeroSection />
      <AboutSection />
      <ResearchSection />
      <ProjectsSection />
      <SkillsSection />
      <EducationSection />
      <ExperienceSection />
      <VisionSection />
      <Footer />
    </main>
  );
}
