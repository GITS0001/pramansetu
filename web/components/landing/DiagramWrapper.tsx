import React from "react";
import { Disclosure } from "@/components/ui/Disclosure";

export interface DiagramWrapperProps {
  ariaLabel: string;
  caption?: string;
  textAlternativeLabel: string;
  textAlternativeHideLabel?: string;
  textAlternativeItems: readonly string[];
  children: React.ReactNode;
  className?: string;
}

export function DiagramWrapper({
  ariaLabel,
  caption,
  textAlternativeLabel,
  textAlternativeHideLabel,
  textAlternativeItems,
  children,
  className = "",
}: DiagramWrapperProps) {
  return (
    <figure className={`space-y-3 ${className}`.trim()}>
      <div className="flex items-center justify-end md:hidden">
        <span className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--panel)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--muted)]">
          Scroll →
        </span>
      </div>
      <div className="relative">
        <div
          role="region"
          aria-label={ariaLabel}
          tabIndex={0}
          className="w-full overflow-x-auto rounded-[2px] border border-[var(--line)] ps-offset-shadow bg-[var(--card)] p-4 sm:p-6"
        >
          {children}
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-px right-px w-8 bg-linear-to-l from-[var(--card)] to-transparent md:hidden"
        />
      </div>
      {caption ? (
        <figcaption className="text-xs sm:text-sm text-[var(--muted)]">{caption}</figcaption>
      ) : null}
      <Disclosure label={textAlternativeLabel} hideLabel={textAlternativeHideLabel}>
        <ol className="list-decimal pl-5 space-y-1.5 text-sm text-[var(--text-secondary)]">
          {textAlternativeItems.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>
      </Disclosure>
    </figure>
  );
}
