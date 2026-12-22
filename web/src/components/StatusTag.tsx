import React from "react";
import { AlertTriangleIcon, CheckCircleIcon } from "@/components/ui/Icons";

export type RegisterStatus = "verified" | "not-found" | "neutral";

export interface StatusTagProps {
  status: RegisterStatus;
  label?: string;
  className?: string;
}

/**
 * Sealed Register status tag.
 * Green (`--verified`) is reserved strictly for "verified" states.
 */
export function StatusTag({ status, label, className = "" }: StatusTagProps) {
  if (status === "verified") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[2px] border border-[var(--verified-border)] bg-[var(--verified-bg)] text-[var(--verified)] text-xs font-bold tracking-wide ${className}`.trim()}
      >
        <CheckCircleIcon size={13} />
        <span>{label ?? "Verified"}</span>
      </span>
    );
  }

  if (status === "not-found") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[2px] border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] text-[var(--status-warning-text)] text-xs font-bold tracking-wide ${className}`.trim()}
      >
        <AlertTriangleIcon size={13} />
        <span>{label ?? "Not found"}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[2px] border border-[var(--line)] bg-[var(--subtle)] text-[var(--ink)] text-xs font-semibold ${className}`.trim()}
    >
      <span>{label ?? "Recorded"}</span>
    </span>
  );
}
