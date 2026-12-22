import React from "react";

export interface RevealProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Static section container (no scroll fade-up animations per Sealed Register guidelines;
 * preserves `.ps-reveal` selector compatibility).
 */
export function Reveal({ children, className = "" }: RevealProps) {
  return <div className={`ps-reveal ${className}`.trim()}>{children}</div>;
}
