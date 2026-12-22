import React from "react";
import { AlertTriangleIcon, CheckCircleIcon, InfoIcon, XCircleIcon } from "./Icons";

export type CalloutTone = "info" | "success" | "warning" | "danger";

export interface CalloutProps {
  tone: CalloutTone;
  title?: string;
  children: React.ReactNode;
  className?: string;
  role?: "status" | "alert" | "note";
}

const STYLES: Record<CalloutTone, string> = {
  info: "bg-[var(--status-info-bg)] border-[var(--status-info-border)] text-[var(--status-info-text)]",
  success: "bg-[var(--status-success-bg)] border-[var(--status-success-border)] text-[var(--status-success-text)]",
  warning: "bg-[var(--status-warning-bg)] border-[var(--status-warning-border)] text-[var(--status-warning-text)]",
  danger: "bg-[var(--status-danger-bg)] border-[var(--status-danger-border)] text-[var(--status-danger-text)]",
};

function CalloutIcon({ tone }: { tone: CalloutTone }) {
  switch (tone) {
    case "success":
      return <CheckCircleIcon size={20} className="mt-0.5" />;
    case "warning":
      return <AlertTriangleIcon size={20} className="mt-0.5" />;
    case "danger":
      return <XCircleIcon size={20} className="mt-0.5" />;
    default:
      return <InfoIcon size={20} className="mt-0.5" />;
  }
}

export function Callout({ tone, title, children, className = "", role }: CalloutProps) {
  const computedRole = role ?? (tone === "danger" ? "alert" : tone === "info" ? "note" : "status");
  return (
    <div
      role={computedRole}
      className={`rounded-[14px] border p-4 flex items-start gap-3 ${STYLES[tone]} ${className}`.trim()}
    >
      <CalloutIcon tone={tone} />
      <div className="min-w-0 flex-1 space-y-1">
        {title ? <p className="font-semibold text-base leading-snug">{title}</p> : null}
        <div className="text-sm sm:text-base leading-relaxed">{children}</div>
      </div>
    </div>
  );
}
