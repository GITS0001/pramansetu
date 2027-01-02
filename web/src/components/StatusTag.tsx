"use client";

import React from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { AlertTriangleIcon, CheckCircleIcon } from "@/components/ui/Icons";
import { LOG_EXPLORER_I18N } from "@/lib/i18nCommon";

export type RegisterStatus = "verified" | "not-found" | "neutral" | "sample";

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
  const { lang } = useLanguage();
  const st = LOG_EXPLORER_I18N[lang].statusTags;

  if (status === "verified") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[2px] border border-[var(--verified-border)] bg-[var(--verified-bg)] text-[var(--verified)] text-xs font-bold tracking-wide ${className}`.trim()}
      >
        <CheckCircleIcon size={13} />
        <span>{label ?? st.verified}</span>
      </span>
    );
  }

  if (status === "not-found") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[2px] border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] text-[var(--status-warning-text)] text-xs font-bold tracking-wide ${className}`.trim()}
      >
        <AlertTriangleIcon size={13} />
        <span>{label ?? st.notFound}</span>
      </span>
    );
  }

  if (status === "sample") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[2px] border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] text-[var(--status-warning-text)] text-xs font-bold tracking-wide ${className}`.trim()}
      >
        <span>{label ?? "Sample"}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[2px] border border-[var(--line)] bg-[var(--subtle)] text-[var(--ink)] text-xs font-semibold ${className}`.trim()}
    >
      <span>{label ?? st.recorded}</span>
    </span>
  );
}
