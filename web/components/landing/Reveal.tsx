"use client";

import React, { useEffect, useRef, useState } from "react";

export interface RevealProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Subtle 180 ms scroll fade-up via IntersectionObserver.
 * - Default state (SSR, JavaScript disabled, print media, prefers-reduced-motion, or missing
 *   IntersectionObserver) renders with opacity: 1 and transform: none.
 * - Uses CSS classes scoped to `@media screen and (prefers-reduced-motion: no-preference)` so
 *   switching to print media or reduced motion never hides below-the-fold sections.
 */
export function Reveal({ children, className = "" }: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [phase, setPhase] = useState<"visible" | "pending" | "done">("visible");

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia?.("print").matches) return;
    if (typeof IntersectionObserver === "undefined") return;

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96) {
      return;
    }

    setPhase("pending");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setPhase("done");
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const stateClass =
    phase === "pending" ? "ps-reveal-pending" : phase === "done" ? "ps-reveal-done" : "";

  return (
    <div ref={ref} className={`ps-reveal ${stateClass} ${className}`.trim()}>
      {children}
    </div>
  );
}
