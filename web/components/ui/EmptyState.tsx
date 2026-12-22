import React from "react";
import { EmptyFolderIllustration } from "./Illustrations";

export interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ title, description, icon, action, className = "" }: EmptyStateProps) {
  return (
    <div
      className={`rounded-[14px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-band)] p-6 sm:p-10 text-center flex flex-col items-center gap-3 ${className}`.trim()}
    >
      <div className="w-14 h-14 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] flex items-center justify-center">
        {icon ?? <EmptyFolderIllustration size={32} />}
      </div>
      <h3 className="font-serif-heading text-lg font-bold text-[var(--text-primary)]">{title}</h3>
      <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-md">{description}</p>
      {action ? <div className="pt-1.5">{action}</div> : null}
    </div>
  );
}
