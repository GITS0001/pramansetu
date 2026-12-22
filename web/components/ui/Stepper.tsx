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
      <ol className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
        {steps.map((step, idx) => {
          const done = idx < currentIndex;
          const active = idx === currentIndex;
          return (
            <li
              key={step.label}
              aria-current={active ? "step" : undefined}
              className={`rounded-[12px] border px-3.5 py-3 flex items-center gap-2.5 transition-colors duration-150 ${
                active
                  ? "bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] border-[var(--btn-primary-bg)] shadow-[var(--shadow-card)]"
                  : done
                    ? "bg-[var(--status-success-bg)] text-[var(--status-success-text)] border-[var(--status-success-border)]"
                    : "bg-[var(--bg-band)] text-[var(--text-muted)] border-[var(--border-subtle)]"
              }`}
            >
              <span
                className={`w-7 h-7 rounded-full inline-flex items-center justify-center text-xs font-bold shrink-0 ${
                  active
                    ? "bg-[var(--btn-primary-text)] text-[var(--btn-primary-bg)]"
                    : done
                      ? "bg-[var(--btn-verify-bg)] text-white"
                      : "bg-[var(--bg-subtle)] text-[var(--text-secondary)] border border-[var(--border-subtle)]"
                }`}
                aria-hidden="true"
              >
                {done ? <CheckIcon size={14} /> : idx + 1}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold leading-tight truncate">{step.label}</p>
                {step.description ? (
                  <p
                    className={`text-xs truncate ${
                      active ? "text-white" : done ? "opacity-95" : "text-[var(--text-muted)]"
                    }`}
                  >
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
