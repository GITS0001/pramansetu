import React from "react";
import { AlertTriangleIcon, CheckCircleIcon, InfoIcon, XCircleIcon } from "./Icons";

export type StatusTone = "success" | "warning" | "danger" | "info" | "neutral";

export interface StatusPillProps {
  tone: StatusTone;
  children: React.ReactNode;
  className?: string;
}

const TONE_STYLE: Record<StatusTone, string> = {
  success: "bg-[#ECFDF3] text-[#14532D] border-[#86EFAC]",
  warning: "bg-[#FFFBEB] text-[#78350F] border-[#FCD34D]",
  danger: "bg-[#FEF2F2] text-[#991B1B] border-[#FCA5A5]",
  info: "bg-[#EFF6FF] text-[#1E3A8A] border-[#93C5FD]",
  neutral: "bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]",
};

function ToneIcon({ tone }: { tone: StatusTone }) {
  switch (tone) {
    case "success":
      return <CheckCircleIcon size={15} />;
    case "warning":
      return <AlertTriangleIcon size={15} />;
    case "danger":
      return <XCircleIcon size={15} />;
    case "info":
      return <InfoIcon size={15} />;
    default:
      return <span className="inline-block w-2 h-2 rounded-full bg-current" aria-hidden="true" />;
  }
}

/** Pill combining an icon and text so status never relies on colour alone. */
export function StatusPill({ tone, children, className = "" }: StatusPillProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-sm font-medium leading-tight ${TONE_STYLE[tone]} ${className}`.trim()}
    >
      <ToneIcon tone={tone} />
      <span>{children}</span>
    </span>
  );
}
