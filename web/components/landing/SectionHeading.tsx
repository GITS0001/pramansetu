import React from "react";

export interface SectionHeadingProps {
  id: string;
  eyebrow?: string;
  title: string;
  lead?: string;
  onNavy?: boolean;
  className?: string;
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  lead,
  onNavy = false,
  className = "",
}: SectionHeadingProps) {
  return (
    <div className={`space-y-3 ${className}`.trim()}>
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="inline-block h-1 w-8 rounded-full bg-[#C9A227] shrink-0"
        />
        {eyebrow ? (
          <p
            className={`text-xs sm:text-sm font-semibold uppercase tracking-wider ${
              onNavy ? "text-[#E5E9F0]" : "text-[var(--green-text)]"
            }`}
          >
            {eyebrow}
          </p>
        ) : null}
      </div>
      <h2
        id={id}
        className={`font-serif-heading text-2xl sm:text-3xl lg:text-[2.15rem] font-bold leading-tight ${
          onNavy ? "text-white" : "text-[#131A2E]"
        }`}
      >
        {title}
      </h2>
      {lead ? (
        <p
          className={`text-base sm:text-lg leading-[1.55] prose-measure ${
            onNavy ? "text-[#E5E9F0]" : "text-[#334155]"
          }`}
        >
          {lead}
        </p>
      ) : null}
    </div>
  );
}
