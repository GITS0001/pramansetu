"use client";

import React, { useId, useState } from "react";
import { InfoIcon } from "./Icons";

export interface InfoPopoverProps {
  term: string;
  explanation: string;
  technicalTerm?: string;
}

/** Inline accessible popover explaining a term in plain language without cluttering the screen. */
export function InfoPopover({ term, explanation, technicalTerm }: InfoPopoverProps) {
  const [open, setOpen] = useState(false);
  const contentId = useId();

  return (
    <span className="relative inline-flex items-center">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={contentId}
        aria-label={`What does "${term}" mean?`}
        onClick={() => setOpen((v) => !v)}
        onBlur={() => setOpen(false)}
        className="ml-1 inline-flex items-center justify-center w-6 h-6 rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer transition-colors"
      >
        <InfoIcon size={15} />
      </button>
      {open ? (
        <span
          id={contentId}
          role="tooltip"
          className="absolute left-0 top-full mt-1.5 z-30 w-64 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3.5 text-xs sm:text-sm text-[var(--text-primary)] shadow-[var(--shadow-elevated)] font-normal leading-relaxed normal-case tracking-normal"
        >
          <span className="block font-semibold">{term}</span>
          <span className="block mt-1 text-[var(--text-secondary)]">{explanation}</span>
          {technicalTerm ? (
            <span className="block mt-1.5 text-xs text-[var(--text-muted)]">
              Technical term: <code className="font-mono">{technicalTerm}</code>
            </span>
          ) : null}
        </span>
      ) : null}
    </span>
  );
}
