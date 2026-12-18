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
    <div className={`rounded-[12px] border border-[#D5DCE6] bg-[#F8FAFC] ${className}`.trim()}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between gap-2 text-left text-sm sm:text-base font-medium text-[#131A2E] hover:bg-[#EEF1F7] rounded-[12px] transition-colors duration-150 cursor-pointer"
      >
        <span>{open ? hideLabel : label}</span>
        <ChevronDownIcon
          size={18}
          className={`transition-transform duration-150 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open ? (
        <div
          id={panelId}
          className="px-4 pb-4 pt-2 border-t border-[#E2E8F0] text-sm text-[#334155] space-y-2 ps-animate-in"
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}
