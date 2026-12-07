"use client";

import type { ReactNode } from "react";

interface ShinyTextProps {
  children: ReactNode;
  className?: string;
}

export default function ShinyText({ children, className = "" }: ShinyTextProps) {
  return (
    <span className={`rb-shiny-text inline-block ${className}`}>
      {children}
    </span>
  );
}
