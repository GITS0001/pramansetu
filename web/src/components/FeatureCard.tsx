import React from "react";

export interface FeatureCardProps {
  title: string;
  description: string;
}

/** Sealed Register feature card with 4px accent left rule and crisp 2px corners. */
export function FeatureCard({ title, description }: FeatureCardProps) {
  return (
    <article className="rounded-[2px] border border-[var(--line)] ps-accent-left bg-[var(--card)] p-5 sm:p-6 space-y-2">
      <h3 className="font-serif-heading text-xl font-bold text-[var(--ink)]">{title}</h3>
      <p className="text-base text-[var(--text-secondary)] leading-[1.6]">{description}</p>
    </article>
  );
}
