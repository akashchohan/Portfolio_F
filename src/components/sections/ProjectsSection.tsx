"use client";

import { motion } from "framer-motion";
import SectionWrapper from "@/components/ui/SectionWrapper";
import GlassCard from "@/components/ui/GlassCard";

const projects = [
  {
    title: "ODMR-Based Quantum Magnetometry System",
    description:
      "Designed and assembled an optically detected magnetic resonance setup for NV-center magnetometry. Integrated RF generation, optical excitation, and lock-in detection to measure magnetic field variations at microtesla sensitivity. Work included PCB design for signal conditioning and Python-based data acquisition.",
    tags: ["Quantum Sensing", "RF Systems", "Signal Processing", "Python"],
    status: "Research Project",
    github: "https://github.com/akashchohan/modular-odmr-silicon-carbide",
  },
  {
    title: "Real-Time Edge Inference Engine",
    description:
      "Built a low-latency inference pipeline for deploying quantized neural networks on ARM Cortex-M microcontrollers. Optimized memory layout and implemented custom operators to achieve sub-10ms inference on classification tasks. Benchmarked against TensorFlow Lite Micro.",
    tags: ["Edge AI", "Embedded Systems", "C/C++", "TinyML"],
    status: "Technical Project",
    github: "https://github.com/akashchohan/edge-inference",
  },
  {
    title: "Multimodal Sensor Fusion Platform",
    description:
      "Developed a data fusion framework combining IMU, LiDAR, and camera streams for robust state estimation. Implemented extended Kalman filtering and tested on mobile robotics platforms. Focused on handling sensor dropouts and timing misalignment.",
    tags: ["Sensor Fusion", "Robotics", "ROS", "Python"],
    status: "Technical Project",
    github: "https://github.com/akashchohan/cautalabs-food-model",
  },
  {
    title: "Spectral Analysis Toolkit for Lab Data",
    description:
      "Created a modular Python library for processing spectroscopy data—FFT analysis, peak detection, baseline correction, and automated report generation. Used in active research for characterizing optical and RF spectra from experimental setups.",
    tags: ["Signal Processing", "Scientific Python", "Data Pipelines"],
    status: "Open Source",
    github: "https://github.com/akashchohan/spectral-toolkit",
  },
];

export default function ProjectsSection() {
  return (
    <SectionWrapper id="projects">
      <div className="mb-12 lg:mb-16">
        <motion.span
          className="text-sm uppercase tracking-widest text-muted mb-4 block"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          Projects
        </motion.span>
        <motion.h2
          className="heading-lg max-w-2xl"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
        >
          Selected work across sensing, embedded systems, and data.
        </motion.h2>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {projects.map((project, index) => (
          <motion.div
            key={project.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.1 }}
          >
            <GlassCard className="h-full flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs uppercase tracking-wider text-accent font-medium px-3 py-1 bg-accent/10 rounded-full">
                  {project.status}
                </span>
                <motion.a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted hover:text-foreground transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  aria-label="View on GitHub"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                  </svg>
                </motion.a>
              </div>
              <h3 className="heading-sm mb-4">{project.title}</h3>
              <p className="body-md text-muted mb-6 flex-grow">
                {project.description}
              </p>
              <div className="flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs font-medium px-3 py-1.5 bg-gray-100 text-gray-600 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </GlassCard>
          </motion.div>
        ))}
      </div>
    </SectionWrapper>
  );
}
