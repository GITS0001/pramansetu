import React from "react";

export interface SectionHeadingProps {
  id: string;
  eyebrow?: string;
  title: string;
  lead?: string;
  onNavy?: boolean;
  centered?: boolean;
  className?: string;
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  lead,
  onNavy = false,
  centered = false,
  className = "",
}: SectionHeadingProps) {
  return (
    <div
      className={`space-y-3.5 ${centered ? "mx-auto max-w-2xl text-center flex flex-col items-center" : ""} ${className}`.trim()}
    >
      {eyebrow ? (
        <span
          className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-[13px] font-bold tracking-[0.06em] uppercase ${
            onNavy
              ? "border-white/20 bg-white/10 text-[#bfdbfe]"
              : "border-[var(--saffron-border)] bg-[var(--saffron-soft)] text-[var(--saffron)]"
          }`}
        >
          <span
            aria-hidden="true"
            className={`size-1.5 rounded-full ${onNavy ? "bg-[#fb923c]" : "bg-[var(--saffron)]"}`}
          />
          {eyebrow}
        </span>
      ) : null}
      <h2
        id={id}
        className={`text-2xl sm:text-3xl lg:text-[2.45rem] font-bold leading-[1.1] tracking-[-.035em] ${
          onNavy ? "text-white" : "text-[var(--ink)]"
        }`}
      >
        {title}
      </h2>
      {lead ? (
        <p
          className={`text-base sm:text-[17px] leading-[1.65] prose-measure ${
            onNavy ? "text-[#c9daf3]" : "text-[var(--muted)]"
          }`}
        >
          {lead}
        </p>
      ) : null}
    </div>
  );
}
