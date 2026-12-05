// components/home/hero-motion-wrapper.tsx
"use client";
import { motion } from "framer-motion";

export function HeroMotionWrapper({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-4"
    >
      {children}
    </motion.div>
  );
}