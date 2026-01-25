"use client";

import { motion } from "framer-motion";
import SectionWrapper from "@/components/ui/SectionWrapper";

const skillCategories = [
  {
    category: "Languages & Core",
    skills: ["Python", "C/C++", "TypeScript", "MATLAB", "SQL", "Bash"],
  },
  {
    category: "Machine Learning",
    skills: [
      "PyTorch",
      "TensorFlow",
      "Scikit-learn",
      "ONNX",
      "TensorRT",
      "Hugging Face",
    ],
  },
  {
    category: "Embedded & Edge",
    skills: [
      "ARM Cortex-M",
      "TensorFlow Lite Micro",
      "CMSIS-NN",
      "FreeRTOS",
      "Arduino",
      "Raspberry Pi",
    ],
  },
  {
    category: "Signal Processing",
    skills: [
      "NumPy/SciPy",
      "DSP Fundamentals",
      "FFT/Spectral Analysis",
      "Kalman Filtering",
      "Lock-in Detection",
    ],
  },
  {
    category: "Hardware & Lab",
    skills: [
      "RF Systems",
      "Optical Setups",
      "PCB Design (KiCad)",
      "Oscilloscopes",
      "DAQ Systems",
      "LabVIEW",
    ],
  },
  {
    category: "Data & Infrastructure",
    skills: [
      "Pandas",
      "PostgreSQL",
      "Docker",
      "Git",
      "Linux",
      "AWS/GCP",
    ],
  },
];

export default function SkillsSection() {
  return (
    <SectionWrapper id="skills" className="bg-gray-50">
      <div className="mb-12 lg:mb-16">
        <motion.span
          className="text-sm uppercase tracking-widest text-muted mb-4 block"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          Skills
        </motion.span>
        <motion.h2
          className="heading-lg max-w-2xl"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
        >
          Tools and technologies I work with regularly.
        </motion.h2>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
        {skillCategories.map((category, index) => (
          <motion.div
            key={category.category}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.1 }}
          >
            <h3 className="heading-sm mb-4 text-accent">{category.category}</h3>
            <div className="flex flex-wrap gap-2">
              {category.skills.map((skill) => (
                <motion.span
                  key={skill}
                  className="text-sm font-medium px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-full shadow-soft"
                  whileHover={{ scale: 1.05, y: -2 }}
                  transition={{ duration: 0.2 }}
                >
                  {skill}
                </motion.span>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </SectionWrapper>
  );
}
