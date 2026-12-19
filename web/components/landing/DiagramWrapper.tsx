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

/**
 * Bounded horizontal-scroll container for system SVG diagrams so 360 px mobile screens
 * never experience page-level overflow, paired with an accessible step-by-step text alternative.
 */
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
      <div
        role="region"
        aria-label={ariaLabel}
        tabIndex={0}
        className="w-full overflow-x-auto rounded-[12px] border border-[#D5DCE6] bg-white p-4 sm:p-6 shadow-[var(--shadow-card)]"
      >
        {children}
      </div>
      {caption ? <figcaption className="text-xs sm:text-sm text-[#475569]">{caption}</figcaption> : null}
      <Disclosure
        label={textAlternativeLabel}
        hideLabel={textAlternativeHideLabel}
      >
        <ol className="list-decimal pl-5 space-y-1.5 text-sm text-[#334155]">
          {textAlternativeItems.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>
      </Disclosure>
    </figure>
  );
}
