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
    <div className={`divide-y divide-[#D5DCE6] rounded-[12px] border border-[#D5DCE6] bg-white shadow-[var(--shadow-card)] ${className}`.trim()}>
      {items.map((item) => {
        const isOpen = Boolean(openIds[item.id]);
        const btnId = `${baseId}-btn-${item.id}`;
        const panelId = `${baseId}-panel-${item.id}`;

        return (
          <div key={item.id}>
            <h3 className="m-0">
              <button
                id={btnId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                className="w-full min-h-[52px] px-5 py-4 flex items-center justify-between gap-4 text-left font-serif-heading text-base sm:text-lg font-bold text-[#131A2E] hover:bg-[#F7F9FB] transition-colors duration-150 cursor-pointer"
              >
                <span>{item.question}</span>
                <ChevronDownIcon
                  size={20}
                  className={`text-[#131A2E] transition-transform duration-150 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={btnId}
              hidden={!isOpen}
              className="px-5 pb-5 pt-1 text-base text-[#334155] leading-[1.55] prose-measure"
            >
              {isOpen ? <p>{item.answer}</p> : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}
