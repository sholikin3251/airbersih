"use client";

import { motion } from "motion/react";

interface BlurTextProps {
  text: string;
  className?: string;
  delay?: number;
  animateBy?: "words" | "letters";
}

export default function BlurText({
  text,
  className = "",
  delay = 45,
  animateBy = "words",
}: BlurTextProps) {
  const segments = animateBy === "words" ? text.split(" ") : text.split("");

  return (
    <span className={`inline-flex flex-wrap ${className}`}>
      {segments.map((segment, idx) => (
        <motion.span
          key={`${segment}-${idx}`}
          initial={{ opacity: 0, filter: "blur(10px)", y: 12 }}
          animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
          transition={{
            duration: 0.45,
            delay: (idx * delay) / 1000,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="inline-block will-change-transform"
        >
          {segment}
          {animateBy === "words" && idx < segments.length - 1 ? "\u00A0" : ""}
        </motion.span>
      ))}
    </span>
  );
}
