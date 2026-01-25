"use client";

import { motion } from "framer-motion";
import SectionWrapper from "@/components/ui/SectionWrapper";
import GlassCard from "@/components/ui/GlassCard";

const experiences = [
  {
    role: "Research Collaborator",
    organization: "Surrey AI Imaging Ltd",
    period: "2024 – Present",
    description:
      "Contributing to applied research on imaging systems and AI-driven analysis pipelines. Working on data processing workflows and model evaluation for real-world deployments.",
  },
  {
    role: "MSc Data Science Student",
    organization: "University of Surrey",
    period: "2023 – Present",
    description:
      "Coursework in machine learning, statistical inference, and data systems. Dissertation research focused on embedded AI and sensor data processing. Engaged in cross-departmental collaborations on experimental systems.",
  },
  {
    role: "Technical Researcher",
    organization: "Independent / Academic Projects",
    period: "2022 – Present",
    description:
      "Self-directed work on quantum sensing instrumentation, edge ML deployment, and signal processing tooling. Participated in early-stage discussions with organizations in the space and Earth observation sectors.",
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
