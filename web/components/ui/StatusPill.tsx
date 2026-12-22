import React from "react";
import { AlertTriangleIcon, CheckCircleIcon, InfoIcon, XCircleIcon } from "./Icons";

export type StatusTone = "success" | "warning" | "danger" | "info" | "neutral";

export interface StatusPillProps {
  tone: StatusTone;
  children: React.ReactNode;
  className?: string;
}

const TONE_STYLE: Record<StatusTone, string> = {
  success: "bg-[var(--status-success-bg)] text-[var(--status-success-text)] border-[var(--status-success-border)]",
  warning: "bg-[var(--status-warning-bg)] text-[var(--status-warning-text)] border-[var(--status-warning-border)]",
  danger: "bg-[var(--status-danger-bg)] text-[var(--status-danger-text)] border-[var(--status-danger-border)]",
  info: "bg-[var(--status-info-bg)] text-[var(--status-info-text)] border-[var(--status-info-border)]",
  neutral: "bg-[var(--status-neutral-bg)] text-[var(--status-neutral-text)] border-[var(--status-neutral-border)]",
};

function ToneIcon({ tone }: { tone: StatusTone }) {
  switch (tone) {
    case "success":
      return <CheckCircleIcon size={14} />;
    case "warning":
      return <AlertTriangleIcon size={14} />;
    case "danger":
      return <XCircleIcon size={14} />;
    case "info":
      return <InfoIcon size={14} />;
    default:
      return <span className="inline-block w-2 h-2 rounded-full bg-current" aria-hidden="true" />;
  }
}

/** Pill combining an icon and text so status never relies on colour alone. */
export function StatusPill({ tone, children, className = "" }: StatusPillProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs sm:text-sm font-medium leading-tight ${TONE_STYLE[tone]} ${className}`.trim()}
    >
      <ToneIcon tone={tone} />
      <span>{children}</span>
    </span>
  );
}
