"use client";

import React, { useState } from "react";
import { CheckIcon, CopyIcon } from "@/components/ui/Icons";

export interface HashTextProps {
  value: string;
  prefixChars?: number;
  suffixChars?: number;
  copyable?: boolean;
  className?: string;
}

export function truncateMiddle(value: string, head = 8, tail = 6): string {
  if (value.length <= head + tail + 3) return value;
  return `${value.slice(0, head)}…${value.slice(-tail)}`;
}

/**
 * Displays a hex hash truncated in the middle, with click-to-copy ("Copied" feedback)
 * and the full hash preserved in `title` and screen-reader text (WCAG 2.5.3 Label-in-Name compliant).
 */
export function HashText({
  value,
  prefixChars = 8,
  suffixChars = 6,
  copyable = true,
  className = "",
}: HashTextProps) {
  const [copied, setCopied] = useState(false);
  const short = truncateMiddle(value, prefixChars, suffixChars);

  async function handleCopy(e: React.MouseEvent) {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  if (!copyable) {
    return (
      <code
        title={value}
        className={`font-mono text-xs sm:text-sm text-[var(--ink)] ${className}`.trim()}
      >
        <span>{short}</span>
        <span className="sr-only"> (full hash {value})</span>
      </code>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => void handleCopy(e)}
      title={`Click to copy full hash: ${value}`}
      className={`inline-flex items-center gap-1.5 min-h-[32px] px-2 py-0.5 rounded-[2px] border border-[var(--line)] bg-[var(--subtle)] hover:bg-[var(--hover)] text-[var(--ink)] font-mono text-xs cursor-pointer transition-colors ${className}`.trim()}
    >
      <span>{short}</span>
      <span className="sr-only"> — copy full hash {value}</span>
      {copied ? (
        <span className="inline-flex items-center gap-1 font-sans font-bold text-[var(--verified)]">
          <CheckIcon size={12} />
          <span>Copied</span>
        </span>
      ) : (
        <CopyIcon size={12} className="text-[var(--muted)]" />
      )}
    </button>
  );
}
