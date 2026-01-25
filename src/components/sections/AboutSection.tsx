"use client";

import { motion } from "framer-motion";
import SectionWrapper from "@/components/ui/SectionWrapper";

export default function AboutSection() {
  return (
    <SectionWrapper id="about">
      <div className="grid lg:grid-cols-12 gap-12 lg:gap-16">
        {/* Header */}
        <div className="lg:col-span-4">
          <motion.span
            className="text-sm uppercase tracking-widest text-muted mb-4 block"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            About
          </motion.span>
          <motion.h2
            className="heading-lg"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            Building systems at the edge of sensing and intelligence.
          </motion.h2>
        </div>

        {/* Content */}
        <div className="lg:col-span-8">
          <motion.div
            className="space-y-6 body-lg text-muted"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <p>
              I am an MSc Data Science student at the University of Surrey, with a foundation in engineering 
              and a focus on intelligent sensing systems. My work sits at the intersection of experimental 
              hardware, applied machine learning, and real-time decision systems.
            </p>
            <p>
              Over the past few years, I have developed experience across a range of technical domains: 
              from designing ODMR-based quantum sensing setups involving RF electronics and optical systems, 
              to building edge-deployed neural networks for resource-constrained environments. I am drawn to 
              problems that require integrating hardware and software tightly—systems where understanding 
              the physics matters as much as the algorithms.
            </p>
            <p>
              I am currently exploring opportunities in PhD research, industry R&D, and technical studentships 
              that allow me to contribute to experimental systems, applied physics, or embedded intelligence. 
              I value work that is rigorous, collaborative, and grounded in real-world constraints.
            </p>
          </motion.div>
        </div>
      </div>
    </SectionWrapper>
  );
}
