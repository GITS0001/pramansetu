"use client";

import React, { useRef, useState } from "react";

export interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  /** Maximum rotation angle in degrees (default 4.5 for subtle executive feel). */
  maxTilt?: number;
  /** Show subtle radial spotlight following the cursor. */
  spotlight?: boolean;
}

/**
 * Lightweight GPU-accelerated 3D perspective card with subtle cursor spotlight.
 * Automatically disables tilt/glare when `prefers-reduced-motion: reduce` is active.
 */
export function TiltCard({
  children,
  className = "",
  maxTilt = 4.5,
  spotlight = true,
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [transform, setTransform] = useState("perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)");
  const [spot, setSpot] = useState({ x: 50, y: 50, opacity: 0 });
  const [dragging, setDragging] = useState(false);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotY = (px - 0.5) * 2 * maxTilt;
    const rotX = (0.5 - py) * 2 * maxTilt;
    setDragging(true);
    setTransform(
      `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(1.012,1.012,1.012)`,
    );
    if (spotlight) {
      setSpot({ x: px * 100, y: py * 100, opacity: 1 });
    }
  };

  const handleLeave = () => {
    setDragging(false);
    setTransform("perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)");
    setSpot((s) => ({ ...s, opacity: 0 }));
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        transform,
        transition: dragging
          ? "transform 90ms ease-out"
          : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
        willChange: "transform",
        transformStyle: "preserve-3d",
      }}
      className={`relative ${className}`.trim()}
    >
      {children}
      {spotlight ? (
        <span
          aria-hidden="true"
          style={{
            opacity: spot.opacity,
            background: `radial-gradient(280px circle at ${spot.x}% ${spot.y}%, rgba(96, 165, 250, 0.16), transparent 65%)`,
            transition: "opacity 240ms ease",
          }}
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
        />
      ) : null}
    </div>
  );
}
