import React from "react";
import { VERIFY_I18N, type Lang } from "@/lib/i18n";
import { VERIFY_EXTRA_I18N } from "@/lib/i18nCommon";
import type { VerifyResult } from "@/lib/verify";
import { AlertTriangleIcon, ShieldCheckIcon, StatusPill, XCircleIcon } from "./ui";

export type VerifyHeroState = "verified" | "caveat" | "failed";

export function classifyVerifyOutcome(
  result: VerifyResult,
  hasTrustBundle: boolean,
  lang: Lang = "en",
): {
  state: VerifyHeroState;
  reason: string;
  nextStep?: string;
} {
  const h = VERIFY_EXTRA_I18N[lang].hero;
  const issuerMissingOnly =
    result.checks.keys_trusted === false &&
    result.key_status === "unknown" &&
    result.errors.length > 0 &&
    result.errors.every((e) => e.includes("not in trustedIssuerPubs"));

  const baseValid =
    result.checks.commitment &&
    result.checks.entry_structure &&
    result.checks.issuer_sig &&
    result.checks.checkpoint_sig &&
    result.checks.index_bounds &&
    result.checks.inclusion_proof &&
    (result.checks.keys_trusted !== false || issuerMissingOnly) &&
    result.key_status !== "revoked_before_entry" &&
    result.key_status !== "not_yet_enrolled";

  if (!baseValid) {
    const failedChecks: string[] = [];
    if (result.checks.commitment === false) failedChecks.push(h.failedChecks.commitment);
    if (result.checks.entry_structure === false) failedChecks.push(h.failedChecks.entry_structure);
    if (result.checks.issuer_sig === false) failedChecks.push(h.failedChecks.issuer_sig);
    if (result.checks.checkpoint_sig === false) failedChecks.push(h.failedChecks.checkpoint_sig);
    if (result.checks.index_bounds === false) failedChecks.push(h.failedChecks.index_bounds);
    if (result.checks.inclusion_proof === false) failedChecks.push(h.failedChecks.inclusion_proof);
    if (result.checks.keys_trusted === false) failedChecks.push(h.failedChecks.keys_trusted);
    if (result.key_status === "revoked_before_entry") failedChecks.push(h.failedChecks.revoked);
    if (result.key_status === "not_yet_enrolled") failedChecks.push(h.failedChecks.not_enrolled);

    const joiner = lang === "en" ? "; " : " · ";
    const endPunct = lang === "en" ? "." : lang === "hi" ? "।" : ".";
    const reason =
      failedChecks.length > 0
        ? `${h.failReasonPrefix}${failedChecks.join(joiner)}${endPunct}`
        : h.failReasonFallback;

    return {
      state: "failed",
      reason,
      nextStep: h.failNextStep,
    };
  }

  // Cryptographic checks passed — check whether key trust & freshness are fully confirmed
  const caveats: string[] = [];
  if (!hasTrustBundle || !result.keys_verified) {
    caveats.push(h.caveats.noBundle);
  }
  if (result.key_status === "suspect_window") {
    caveats.push(h.caveats.suspectWindow);
  } else if (result.key_status === "unknown" && hasTrustBundle && result.keys_verified) {
    caveats.push(h.caveats.unknownKey);
  }
  if (result.key_history_outdated) {
    caveats.push(h.caveats.outdated);
  }
  if (result.checks.witness_quorum === false) {
    caveats.push(h.caveats.witnessQuorum);
  }

  if (caveats.length > 0) {
    return {
      state: "caveat",
      reason: caveats.join(" "),
      nextStep: h.caveatNextStep,
    };
  }

  return {
    state: "verified",
    reason: h.verifiedReason,
  };
}

export interface VerifyResultHeroProps {
  result: VerifyResult;
  hasTrustBundle: boolean;
  snapshotSize?: number;
  snapshotTime?: string;
  issuerDept?: string;
  entryKind?: string;
  entryVersion?: number;
  lang: Lang;
}

const ENTRY_SUMMARY_LABELS: Record<
  Lang,
  { issuedBy: string; deptWord: string; issued: string; corrected: string; revoked: string }
> = {
  en: {
    issuedBy: "Issued by",
    deptWord: "Dept",
    issued: "Original record",
    corrected: "Corrected version (original history is preserved)",
    revoked: "Cancelled (Revoked)",
  },
  hi: {
    issuedBy: "जारीकर्ता:",
    deptWord: "विभाग",
    issued: "मूल रिकॉर्ड",
    corrected: "सुधारित संस्करण (मूल इतिहास सुरक्षित है)",
    revoked: "निरस्त (रद्द)",
  },
  mr: {
    issuedBy: "जारीकर्ता:",
    deptWord: "विभाग",
    issued: "मूळ नोंद",
    corrected: "दुरुस्त आवृत्ती (मूळ इतिहास जतन आहे)",
    revoked: "रद्द केलेली नोंद",
  },
};

export function VerifyResultHero({
  result,
  hasTrustBundle,
  snapshotSize,
  snapshotTime,
  issuerDept,
  entryKind,
  entryVersion,
  lang,
}: VerifyResultHeroProps) {
  const t = VERIFY_I18N[lang];
  const h = VERIFY_EXTRA_I18N[lang].hero;
  const es = ENTRY_SUMMARY_LABELS[lang];
  const { state, reason, nextStep } = classifyVerifyOutcome(result, hasTrustBundle, lang);

  const styles =
    state === "verified"
      ? "bg-[var(--status-success-bg)] border-[var(--status-success-border)] text-[var(--status-success-text)]"
      : state === "caveat"
        ? "bg-[var(--status-warning-bg)] border-[var(--status-warning-border)] text-[var(--status-warning-text)]"
        : "bg-[var(--status-danger-bg)] border-[var(--status-danger-border)] text-[var(--status-danger-text)]";

  const headline =
    state === "verified"
      ? t.verifiedHeadline
      : state === "caveat"
        ? t.caveatHeadline
        : t.failedHeadline;

  const Icon =
    state === "verified"
      ? ShieldCheckIcon
      : state === "caveat"
        ? AlertTriangleIcon
        : XCircleIcon;

  const versionSummary =
    entryKind === "revoke"
      ? es.revoked
      : entryKind === "correct" || (typeof entryVersion === "number" && entryVersion > 1)
        ? `${es.corrected}${typeof entryVersion === "number" ? ` (v${entryVersion})` : ""}`
        : typeof entryVersion === "number"
          ? `${es.issued} (v${entryVersion})`
          : null;

  return (
    <div
      role={state === "failed" ? "alert" : "status"}
      data-verify-state={state}
      className={`rounded-[14px] border-2 p-5 sm:p-6 space-y-3.5 ps-animate-in ${styles}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-[12px] border border-current/25 flex items-center justify-center shrink-0">
            <Icon size={30} />
          </div>
          <div className="space-y-1 min-w-0">
            <h2 className="font-serif-heading text-xl sm:text-2xl font-bold text-current leading-snug">
              {headline}
            </h2>
            {issuerDept || versionSummary ? (
              <p className="text-sm sm:text-base font-semibold">
                {issuerDept ? (
                  <>
                    {es.issuedBy}{" "}
                    <span className="capitalize">{issuerDept}</span> {es.deptWord}
                  </>
                ) : null}
                {issuerDept && versionSummary ? " · " : null}
                {versionSummary}
              </p>
            ) : null}
            <p className="text-sm sm:text-base font-medium">
              {typeof snapshotSize === "number" ? `${h.snapshotPrefix}${snapshotSize}` : h.snapshotUnavailable}
              {snapshotTime ? ` · ${snapshotTime}` : ""}
            </p>
          </div>
        </div>
        <StatusPill tone="info">{t.offlineBadge}</StatusPill>
      </div>

      <p className="text-sm sm:text-base leading-relaxed">{reason}</p>
      {nextStep ? (
        <p className="text-sm font-medium">
          {h.nextStepPrefix}
          {nextStep}
        </p>
      ) : null}
    </div>
  );
}
