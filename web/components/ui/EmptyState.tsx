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
      className={`rounded-[12px] border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-6 sm:p-8 text-center flex flex-col items-center gap-3 ${className}`.trim()}
    >
      <div className="w-14 h-14 rounded-full bg-[#EEF1F7] text-[#131A2E] flex items-center justify-center">
        {icon ?? <EmptyFolderIllustration size={34} />}
      </div>
      <h3 className="font-serif-heading text-lg font-bold text-[#131A2E]">{title}</h3>
      <p className="text-sm sm:text-base text-[#475569] max-w-md">{description}</p>
      {action ? <div className="pt-1">{action}</div> : null}
    </div>
  );
}
