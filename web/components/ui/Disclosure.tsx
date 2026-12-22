"use client";

import React, { useId, useState } from "react";
import { ChevronDownIcon } from "./Icons";

export interface DisclosureProps {
  label?: string;
  hideLabel?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
  className?: string;
}

/** Accessible expandable section for progressive disclosure of technical details. */
export function Disclosure({
  label = "Show technical details",
  hideLabel = "Hide technical details",
  defaultOpen = false,
  children,
  className = "",
}: DisclosureProps) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();

  return (
    <div className={`rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-band)] ${className}`.trim()}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between gap-2 text-left text-sm sm:text-base font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] rounded-[12px] transition-colors duration-150 cursor-pointer"
      >
        <span>{open ? hideLabel : label}</span>
        <ChevronDownIcon
          size={18}
          className={`text-[var(--text-muted)] transition-transform duration-150 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open ? (
        <div
          id={panelId}
          className="px-4 pb-4 pt-2.5 border-t border-[var(--border-subtle)] text-sm text-[var(--text-secondary)] space-y-2 ps-animate-in"
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}
