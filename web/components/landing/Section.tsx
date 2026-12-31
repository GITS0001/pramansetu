import React from "react";
import { Container } from "./Container";

export type SectionVariant = "white" | "pale" | "navy";

export interface SectionProps {
  id: string;
  variant?: SectionVariant;
  ariaLabelledby?: string;
  ariaLabel?: string;
  merklePattern?: boolean;
  compact?: boolean;
  className?: string;
  containerClassName?: string;
  children: React.ReactNode;
}

const VARIANT_CLASSES: Record<SectionVariant, string> = {
  white: "bg-[color-mix(in_srgb,var(--panel)_65%,transparent)] text-[var(--ink)]",
  pale: "bg-[color-mix(in_srgb,var(--page)_65%,transparent)] text-[var(--ink)] border-y border-[var(--line)]",
  navy: "bg-[var(--bg-contrast)] text-[var(--text-on-contrast)] border-y border-[var(--border-contrast)] relative overflow-hidden",
};

export function Section({
  id,
  variant = "white",
  ariaLabelledby,
  ariaLabel,
  merklePattern = false,
  compact = false,
  className = "",
  containerClassName = "",
  children,
}: SectionProps) {
  const spacing = compact ? "py-8 sm:py-10" : "py-14 sm:py-18 lg:py-20";

  return (
    <section
      id={id}
      tabIndex={-1}
      aria-labelledby={ariaLabelledby}
      aria-label={!ariaLabelledby ? ariaLabel : undefined}
      className={`relative scroll-mt-20 focus:outline-none ${VARIANT_CLASSES[variant]} ${spacing} ${className}`.trim()}
    >
      {variant !== "navy" ? (
        <div
          aria-hidden="true"
          className="ps-page-dots pointer-events-none select-none absolute inset-0 opacity-40"
        />
      ) : null}
      {variant === "navy" && merklePattern ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 320"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none select-none absolute inset-0 w-full h-full opacity-[0.06]"
        >
          <g stroke="#e5e9f0" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="960" cy="48" r="10" />
            <circle cx="860" cy="128" r="9" />
            <circle cx="1060" cy="128" r="9" />
            <circle cx="810" cy="216" r="8" />
            <circle cx="910" cy="216" r="8" />
            <circle cx="1010" cy="216" r="8" />
            <circle cx="1110" cy="216" r="8" />
            <path d="M952 55 868 121M968 55 1052 121" />
            <path d="M854 136 815 208M866 136 905 208" />
            <path d="M1054 136 1015 208M1066 136 1105 208" />
          </g>
        </svg>
      ) : null}
      <Container className={`relative z-10 ${containerClassName}`.trim()}>{children}</Container>
    </section>
  );
}
