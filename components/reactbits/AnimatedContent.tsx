"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

interface AnimatedContentProps {
  children: ReactNode;
  delay?: number;
  distance?: number;
  className?: string;
}

export default function AnimatedContent({
  children,
  delay = 0,
  distance = 20,
  className = "",
}: AnimatedContentProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: distance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.45,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
