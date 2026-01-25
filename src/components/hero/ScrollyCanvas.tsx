"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

// Generate frame paths - 105 frames total with alternating delay patterns
const TOTAL_FRAMES = 105;
const getFramePath = (index: number): string => {
  const paddedIndex = index.toString().padStart(3, "0");
  // Pattern: frames at indices 1, 4, 7, 10... (every 3rd starting from 1) have 0.066s delay
  // All others have 0.067s delay
  const delay = (index % 3 === 1) ? "0.066s" : "0.067s";
  return `/sequence/frame_${paddedIndex}_delay-${delay}.png`;
};

export default function ScrollyCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [images, setImages] = useState<HTMLImageElement[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Preload all images
  useEffect(() => {
    const loadImages = async () => {
      const imagePromises: Promise<HTMLImageElement>[] = [];
      
      for (let i = 0; i < TOTAL_FRAMES; i++) {
        const promise = new Promise<HTMLImageElement>((resolve, reject) => {
          const img = new Image();
          img.onload = () => {
            setLoadProgress((prev) => prev + 1);
            resolve(img);
          };
          img.onerror = reject;
          img.src = getFramePath(i);
        });
        imagePromises.push(promise);
      }

      try {
        const loadedImages = await Promise.all(imagePromises);
        setImages(loadedImages);
        setIsLoaded(true);
      } catch (error) {
        console.error("Failed to load images:", error);
      }
    };

    loadImages();
  }, []);

  // Draw frame on canvas with cover-style scaling
  const drawFrame = useCallback(
    (frameIndex: number) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      const img = images[frameIndex];

      if (!canvas || !ctx || !img) return;

      // Set canvas size to match viewport
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);

      // Calculate cover-style scaling
      const imgRatio = img.width / img.height;
      const canvasRatio = rect.width / rect.height;

      let drawWidth, drawHeight, drawX, drawY;

      if (imgRatio > canvasRatio) {
        // Image is wider - fit height
        drawHeight = rect.height;
        drawWidth = rect.height * imgRatio;
        drawX = (rect.width - drawWidth) / 2;
        drawY = 0;
      } else {
        // Image is taller - fit width
        drawWidth = rect.width;
        drawHeight = rect.width / imgRatio;
        drawX = 0;
        drawY = (rect.height - drawHeight) / 2;
      }

      ctx.clearRect(0, 0, rect.width, rect.height);
      ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
    },
    [images]
  );

  // Update canvas on scroll
  useEffect(() => {
    if (!isLoaded || images.length === 0) return;

    const unsubscribe = scrollYProgress.on("change", (progress) => {
      const frameIndex = Math.min(
        Math.floor(progress * TOTAL_FRAMES),
        TOTAL_FRAMES - 1
      );
      requestAnimationFrame(() => drawFrame(frameIndex));
    });

    // Draw initial frame
    drawFrame(0);

    return () => unsubscribe();
  }, [isLoaded, images, scrollYProgress, drawFrame]);

  // Handle resize
  useEffect(() => {
    if (!isLoaded) return;

    const handleResize = () => {
      const progress = scrollYProgress.get();
      const frameIndex = Math.min(
        Math.floor(progress * TOTAL_FRAMES),
        TOTAL_FRAMES - 1
      );
      drawFrame(frameIndex);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isLoaded, scrollYProgress, drawFrame]);

  // Loading progress percentage
  const loadingPercent = Math.round((loadProgress / TOTAL_FRAMES) * 100);

  return (
    <div
      ref={containerRef}
      className="relative h-[300vh]"
      style={{ backgroundColor: "#0a0a0a" }}
    >
      {/* Sticky Canvas Container */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Loading Indicator */}
        {!isLoaded && (
          <motion.div
            initial={{ opacity: 1 }}
            animate={{ opacity: isLoaded ? 0 : 1 }}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0a0a0a]"
          >
            <div className="relative w-48 h-1 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className="absolute inset-y-0 left-0 bg-white/80 rounded-full"
                style={{ width: `${loadingPercent}%` }}
                transition={{ duration: 0.1 }}
              />
            </div>
            <p className="mt-4 text-white/40 text-sm font-light">
              Loading experience...
            </p>
          </motion.div>
        )}

        {/* Canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full"
          style={{ backgroundColor: "#0a0a0a" }}
        />
      </div>
    </div>
  );
}
