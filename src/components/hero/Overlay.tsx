"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

interface TextBlock {
  id: string;
  lines: string[];
  position: "center" | "left" | "right";
  startProgress: number;
  endProgress: number;
}

const textBlocks: TextBlock[] = [
  {
    id: "intro",
    lines: ["Akash Chohan", "Intelligent sensing. Embedded AI. Experimental systems."],
    position: "center",
    startProgress: 0,
    endProgress: 0.25,
  },
  {
    id: "research",
    lines: [
      "I explore the intersection of hardware",
      "and intelligence. Building systems that",
      "sense, process, and decide in real time.",
    ],
    position: "left",
    startProgress: 0.25,
    endProgress: 0.5,
  },
  {
    id: "engineering",
    lines: [
      "From quantum sensing setups to",
      "edge deployed models, I design",
      "experiments that work in the real world.",
    ],
    position: "right",
    startProgress: 0.5,
    endProgress: 0.75,
  },
];

export default function Overlay() {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 z-10 pointer-events-none h-[300vh]"
    >
      <div className="sticky top-0 h-screen w-full flex items-center justify-center">
        {textBlocks.map((block) => (
          <TextBlockComponent
            key={block.id}
            block={block}
            scrollYProgress={scrollYProgress}
          />
        ))}
      </div>
    </div>
  );
}

interface TextBlockComponentProps {
  block: TextBlock;
  scrollYProgress: ReturnType<typeof useScroll>["scrollYProgress"];
}

function TextBlockComponent({ block, scrollYProgress }: TextBlockComponentProps) {
  // Calculate opacity based on scroll progress
  const fadeInStart = block.startProgress;
  const fadeInEnd = block.startProgress + 0.05;
  const fadeOutStart = block.endProgress - 0.05;
  const fadeOutEnd = block.endProgress;

  const opacity = useTransform(
    scrollYProgress,
    [fadeInStart, fadeInEnd, fadeOutStart, fadeOutEnd],
    [0, 1, 1, 0]
  );

  // Subtle vertical parallax
  const y = useTransform(
    scrollYProgress,
    [block.startProgress, block.endProgress],
    [30, -30]
  );

  // Position classes
  const positionClasses = {
    center: "items-center justify-center text-center",
    left: "items-center justify-start text-left pl-6 md:pl-16 lg:pl-24",
    right: "items-center justify-end text-right pr-6 md:pr-16 lg:pr-24",
  };

  return (
    <motion.div
      style={{ opacity, y }}
      className={`absolute inset-0 flex ${positionClasses[block.position]}`}
    >
      <div className="max-w-4xl px-6">
        {block.id === "intro" ? (
          // Hero intro with name styling
          <>
            <motion.h1
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-semibold text-white tracking-tight mb-4 md:mb-6"
              style={{ letterSpacing: "-0.02em" }}
            >
              {block.lines[0]}
            </motion.h1>
            <motion.p className="text-base sm:text-lg md:text-xl text-white/60 font-light max-w-xl mx-auto">
              {block.lines[1]}
            </motion.p>
          </>
        ) : (
          // Regular text blocks
          <div className="space-y-1 md:space-y-2">
            {block.lines.map((line, index) => (
              <motion.p
                key={index}
                className="text-lg sm:text-xl md:text-2xl lg:text-3xl text-white/90 font-light leading-relaxed"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                {line}
              </motion.p>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
