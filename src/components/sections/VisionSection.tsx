"use client";

import { motion } from "framer-motion";
import SectionWrapper from "@/components/ui/SectionWrapper";

export default function VisionSection() {
  return (
    <SectionWrapper className="bg-gray-50">
      <div className="max-w-3xl mx-auto text-center">
        <motion.span
          className="text-sm uppercase tracking-widest text-muted mb-4 block"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          Vision
        </motion.span>
        <motion.h2
          className="heading-lg mb-8"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
        >
          What I am working towards.
        </motion.h2>
        <motion.div
          className="space-y-6 body-lg text-muted"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
        >
          <p>
            I am actively seeking PhD positions and research roles where I can contribute 
            to experimental systems that bridge sensing hardware and intelligent algorithms. 
            My interests lie in environments where rigorous engineering meets frontier 
            science—whether that is developing next-generation sensor systems, deploying 
            AI at the edge, or building instrumentation for fundamental research.
          </p>
          <p>
            I am also open to R&D roles in industry that emphasize technical depth: 
            applied data science, scientific software development, and embedded system 
            design. The common thread is work that is hands-on, technically demanding, 
            and has real-world impact.
          </p>
          <p>
            If you are working on something at this intersection and are looking for 
            a collaborator, I would be glad to hear from you.
          </p>
        </motion.div>
      </div>
    </SectionWrapper>
  );
}
