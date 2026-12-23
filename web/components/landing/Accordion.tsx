"use client";

import React, { useId, useState } from "react";
import { ChevronDownIcon } from "@/components/ui/Icons";

export interface AccordionItem {
  id: string;
  question: string;
  answer: string;
}

export interface AccordionProps {
  items: readonly AccordionItem[];
  defaultOpenId?: string;
  className?: string;
}

export function Accordion({ items, defaultOpenId, className = "" }: AccordionProps) {
  const baseId = useId();
  const [openIds, setOpenIds] = useState<Record<string, boolean>>(() =>
    defaultOpenId ? { [defaultOpenId]: true } : {},
  );

  const toggle = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className={`space-y-3 ${className}`.trim()}>
      {items.map((item) => {
        const isOpen = Boolean(openIds[item.id]);
        const btnId = `${baseId}-btn-${item.id}`;
        const panelId = `${baseId}-panel-${item.id}`;

        return (
          <div
            key={item.id}
            className={`rounded-2xl border bg-[var(--panel)] overflow-hidden shadow-[var(--shadow-card)] transition-colors duration-150 ${
              isOpen ? "border-[var(--accent-border)]" : "border-[var(--line)]"
            }`}
          >
            <h3 className="m-0">
              <button
                id={btnId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                className="w-full min-h-[56px] px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left text-base sm:text-lg font-semibold text-[var(--ink)] hover:bg-[var(--soft)]/60 transition-colors cursor-pointer"
              >
                <span>{item.question}</span>
                <ChevronDownIcon
                  size={18}
                  className={`shrink-0 transition-transform duration-200 ${
                    isOpen ? "rotate-180 text-[var(--saffron)]" : "text-[var(--muted)]"
                  }`}
                />
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={btnId}
              aria-hidden={!isOpen}
              className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <div className="px-5 sm:px-6 pb-5 pt-1 text-sm sm:text-base text-[var(--muted)] leading-[1.65] prose-measure">
                  <p>{item.answer}</p>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
