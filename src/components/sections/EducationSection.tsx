"use client";

import { motion } from "framer-motion";
import SectionWrapper from "@/components/ui/SectionWrapper";
import GlassCard from "@/components/ui/GlassCard";

const education = [
  {
    degree: "Msc Data Science",
    field: "Data Science",
    institution: "University of Surrey",
    location: "Guildford, Surrey",
    period: "2025 – 2026",
    description:
      "Focus on machine learning, statistical inference, and data systems. Dissertation research on embedded AI and sensor data processing.",
  },
  {
    degree: "Bsc Computer Science",
    field: "Computer Science & Engineering",
    institution: "Guru Nanak Dev University",
    location: "Amritsar, Punjab",
    period: "2022 – 2025",
    description:
      "Core coursework in programming, electronics, signal processing, and Software Engineering. Final year project on Optically Detected Magnetic Resonance (ODMR).",
  },
  {
    degree: "Three Year Diploma",
    field: "Computer Science & Engineering",
    institution: "Mehr Chand Polytechnic College",
    location: "Jalandhar, Punjab",
    period: "2019 – 2022",
    description:
      "Foundation in technical skills and practical engineering applications.",
  },
];

export default function EducationSection() {
  return (
    <SectionWrapper id="education" className="bg-gray-50">
      <div className="mb-12 lg:mb-16">
        <motion.span
          className="text-sm uppercase tracking-widest text-muted mb-4 block"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          Education
        </motion.span>
        <motion.h2
          className="heading-lg max-w-2xl"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
        >
          Academic background and qualifications.
        </motion.h2>
      </div>

      <div className="space-y-6">
        {education.map((edu, index) => (
          <motion.div
            key={edu.degree}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.1 }}
          >
            <GlassCard>
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-4">
                <div>
                  <h3 className="heading-sm">{edu.degree}</h3>
                  <p className="text-accent font-medium">{edu.field}</p>
                  <p className="text-muted text-sm mt-1">
                    {edu.institution} • {edu.location}
                  </p>
                </div>
                <span className="text-sm text-muted whitespace-nowrap">
                  {edu.period}
                </span>
              </div>
              <p className="body-md text-muted">{edu.description}</p>
            </GlassCard>
          </motion.div>
        ))}
      </div>
    </SectionWrapper>
  );
}
