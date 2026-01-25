"use client";

import { motion } from "framer-motion";
import SectionWrapper from "@/components/ui/SectionWrapper";
import GlassCard from "@/components/ui/GlassCard";

const experiences = [
  {
    role: "Research Collaborator",
    organization: "Surrey AI Imaging Ltd",
    period: "2026 – Present",
    description:
      "Contributing to applied research on imaging systems and AI-driven analysis pipelines. Working on data processing workflows and model evaluation for real-world deployments.",
  },
  {
    role: "Random Self Researcher",
    organization: "Independent",
    period: "2024 – Present",
    description:
      "Alongside formal projects, I independently explore topics across photolithography, neurotechnology, biosciences, semiconductor devices, psychology, and socio-technical systems. This work is self-directed and focused on building conceptual understanding rather than publication.",
  },
  {
    role: "Research Assistant",
    organization: "GNDU Quantum Lab",
    period: "2024 – 2025",
    description:
      "Designed and built a modular, low-cost ODMR quantum sensing system using Silicon Carbide (SiC). The setup integrates a custom RF synthesizer, temperature-controlled laser excitation, optical fluorescence detection, and software lock-in amplification (via Red Pitaya). Using 808 nm optical excitation and RF spin manipulation, I demonstrated room-temperature ODMR and detected spin resonances around ~70 MHz. The system is modular, scalable, and suitable for research and quantum education.",
  },
];

export default function ExperienceSection() {
  return (
    <SectionWrapper id="experience">
      <div className="mb-12 lg:mb-16">
        <motion.span
          className="text-sm uppercase tracking-widest text-muted mb-4 block"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          Experience
        </motion.span>
        <motion.h2
          className="heading-lg max-w-2xl"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
        >
          Industry and collaboration experience.
        </motion.h2>
      </div>

      <div className="space-y-6">
        {experiences.map((exp, index) => (
          <motion.div
            key={exp.role}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.1 }}
          >
            <GlassCard>
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-4">
                <div>
                  <h3 className="heading-sm">{exp.role}</h3>
                  <p className="text-accent font-medium">{exp.organization}</p>
                </div>
                <span className="text-sm text-muted whitespace-nowrap">
                  {exp.period}
                </span>
              </div>
              <p className="body-md text-muted">{exp.description}</p>
            </GlassCard>
          </motion.div>
        ))}
      </div>
    </SectionWrapper>
  );
}
