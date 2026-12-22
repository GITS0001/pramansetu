import React from "react";

export interface StepCardProps {
  stepNumber: number;
  title: string;
  description: string;
}

/** Numbered sequence card (1. Publish, 2. Log, 3. Verify) with 4px saffron-vermilion left border. */
export function StepCard({ stepNumber, title, description }: StepCardProps) {
  return (
    <li className="rounded-[2px] border border-[var(--line)] ps-accent-left bg-[var(--card)] p-5 space-y-2">
      <div className="flex items-baseline gap-2.5">
        <span className="font-mono text-sm font-bold text-[var(--accent-ink)]">
          0{stepNumber}
        </span>
        <h3 className="font-serif-heading text-xl font-bold text-[var(--ink)]">{title}</h3>
      </div>
      <p className="text-base text-[var(--text-secondary)] leading-[1.6]">{description}</p>
    </li>
  );
}
