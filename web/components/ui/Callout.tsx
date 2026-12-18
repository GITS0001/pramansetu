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
  info: "bg-[#EFF6FF] border-[#93C5FD] text-[#1E3A8A]",
  success: "bg-[#ECFDF3] border-[#86EFAC] text-[#14532D]",
  warning: "bg-[#FFFBEB] border-[#FCD34D] text-[#78350F]",
  danger: "bg-[#FEF2F2] border-[#FCA5A5] text-[#991B1B]",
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
      className={`rounded-[12px] border p-4 flex items-start gap-3 ${STYLES[tone]} ${className}`.trim()}
    >
      <CalloutIcon tone={tone} />
      <div className="min-w-0 flex-1 space-y-1">
        {title ? <p className="font-semibold text-base leading-snug">{title}</p> : null}
        <div className="text-sm sm:text-base leading-relaxed">{children}</div>
      </div>
    </div>
  );
}
