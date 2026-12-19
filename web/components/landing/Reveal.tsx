"use client";

import React, { useEffect, useRef, useState } from "react";

export interface RevealProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Subtle 180 ms scroll fade-up via IntersectionObserver.
 * - Renders visible in SSR / initial HTML so non-JS, print, and reduced-motion never hide content.
 * - Uses CSS transform only (no height/margin changes) so Cumulative Layout Shift (CLS) is zero.
 * - Completely disabled when prefers-reduced-motion: reduce is active.
 */
export function Reveal({ children, className = "" }: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [phase, setPhase] = useState<"visible" | "pending" | "revealed">("visible");

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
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
            setPhase("revealed");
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

  const motionStyle: React.CSSProperties | undefined =
    phase === "pending"
      ? { opacity: 0, transform: "translateY(8px)" }
      : phase === "revealed"
        ? {
            opacity: 1,
            transform: "translateY(0)",
            transition: "opacity 180ms cubic-bezier(0.2, 0, 0, 1), transform 180ms cubic-bezier(0.2, 0, 0, 1)",
          }
        : undefined;

  return (
    <div ref={ref} style={motionStyle} className={className}>
      {children}
    </div>
  );
}
