import React from "react";
import { Container } from "./Container";

export type SectionVariant = "white" | "pale" | "navy";

export interface SectionProps {
  id: string;
  variant?: SectionVariant;
  ariaLabelledby?: string;
  ariaLabel?: string;
  /** Renders a faint decorative Merkle-tree SVG motif on navy bands without reducing text contrast. */
  merklePattern?: boolean;
  /** Compact vertical padding for narrow strips (such as the 3-fact trust strip). */
  compact?: boolean;
  className?: string;
  containerClassName?: string;
  children: React.ReactNode;
}

const VARIANT_CLASSES: Record<SectionVariant, string> = {
  white: "bg-[#FFFFFF] text-[#131A2E]",
  pale: "bg-[#F7F9FB] text-[#131A2E] border-y border-[#D5DCE6]/70",
  navy: "bg-[#131A2E] text-white relative overflow-hidden",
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
  const spacing = compact ? "py-7 sm:py-9" : "py-14 lg:py-24";

  return (
    <section
      id={id}
      tabIndex={-1}
      aria-labelledby={ariaLabelledby}
      aria-label={!ariaLabelledby ? ariaLabel : undefined}
      className={`scroll-mt-20 focus:outline-none ${VARIANT_CLASSES[variant]} ${spacing} ${className}`.trim()}
    >
      {variant === "navy" && merklePattern ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 320"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none select-none absolute inset-0 w-full h-full opacity-[0.06]"
        >
          <g stroke="#E5E9F0" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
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
