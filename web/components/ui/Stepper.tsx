import React from "react";
import { CheckIcon } from "./Icons";

export interface StepItem {
  label: string;
  description?: string;
}

export interface StepperProps {
  steps: StepItem[];
  currentIndex: number; // 0-based
  className?: string;
}

export function Stepper({ steps, currentIndex, className = "" }: StepperProps) {
  return (
    <nav aria-label="Progress steps" className={className}>
      <ol className="grid grid-cols-1 sm:grid-cols-5 gap-2">
        {steps.map((step, idx) => {
          const done = idx < currentIndex;
          const active = idx === currentIndex;
          return (
            <li
              key={step.label}
              aria-current={active ? "step" : undefined}
              className={`rounded-[10px] border px-3 py-2.5 flex items-center gap-2.5 transition-colors duration-150 ${
                active
                  ? "bg-[#131A2E] text-white border-[#131A2E]"
                  : done
                    ? "bg-[#ECFDF3] text-[#14532D] border-[#86EFAC]"
                    : "bg-[#F8FAFC] text-[#475569] border-[#D5DCE6]"
              }`}
            >
              <span
                className={`w-7 h-7 rounded-full inline-flex items-center justify-center text-sm font-bold shrink-0 ${
                  active
                    ? "bg-[#C9A227] text-[#131A2E]"
                    : done
                      ? "bg-[var(--green-text)] text-white"
                      : "bg-[#E2E8F0] text-[#334155]"
                }`}
                aria-hidden="true"
              >
                {done ? <CheckIcon size={14} /> : idx + 1}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold leading-tight truncate">{step.label}</p>
                {step.description ? (
                  <p className={`text-xs truncate ${active ? "text-[#E2E8F0]" : "text-[#334155]"}`}>
                    {step.description}
                  </p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
