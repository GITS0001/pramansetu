import React from "react";
import { VERIFY_I18N, type Lang } from "@/lib/i18n";
import type { VerifyResult } from "@/lib/verify";
import { AlertTriangleIcon, ShieldCheckIcon, StatusPill, XCircleIcon } from "./ui";

export type VerifyHeroState = "verified" | "caveat" | "failed";

export function classifyVerifyOutcome(result: VerifyResult, hasTrustBundle: boolean): {
  state: VerifyHeroState;
  reason: string;
  nextStep?: string;
} {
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
    if (result.checks.commitment === false) failedChecks.push("the record fingerprint does not match");
    if (result.checks.entry_structure === false) failedChecks.push("the log entry format is invalid");
    if (result.checks.issuer_sig === false) failedChecks.push("the department signature did not verify");
    if (result.checks.checkpoint_sig === false) failedChecks.push("the log snapshot signature did not verify");
    if (result.checks.index_bounds === false) failedChecks.push("the record position is outside the snapshot");
    if (result.checks.inclusion_proof === false) failedChecks.push("the proof that this record is in the log failed");
    if (result.checks.keys_trusted === false) failedChecks.push("the keys do not match the trusted list");
    if (result.key_status === "revoked_before_entry") failedChecks.push("the department key was already revoked");
    if (result.key_status === "not_yet_enrolled") failedChecks.push("the department key was not enrolled yet");

    const reason =
      failedChecks.length > 0
        ? `Check failed because ${failedChecks.join("; ")}.`
        : "One or more cryptographic checks failed.";

    return {
      state: "failed",
      reason,
      nextStep: "Ask the issuing department for a fresh proof file or contact an auditor.",
    };
  }

  // Cryptographic checks passed — check whether key trust & freshness are fully confirmed
  const caveats: string[] = [];
  if (!hasTrustBundle || !result.keys_verified) {
    caveats.push("The issuer's key was not checked against a trusted list.");
  }
  if (result.key_status === "suspect_window") {
    caveats.push("This record was signed during a reported key-compromise window and requires review.");
  } else if (result.key_status === "unknown") {
    caveats.push("The issuer's key was not checked against an indexed trusted list.");
  }
  if (result.key_history_outdated) {
    caveats.push("Your local trusted list is older than this proof; key history may be outdated.");
  }
  if (result.checks.witness_quorum === false) {
    caveats.push("Optional independent witness quorum was not met for this snapshot.");
  }

  if (caveats.length > 0) {
    return {
      state: "caveat",
      reason: caveats.join(" "),
      nextStep: "Refresh the trusted list when online, or ask the department to confirm the signing key.",
    };
  }

  return {
    state: "verified",
    reason: "Every check passed against your local trusted list.",
  };
}

export interface VerifyResultHeroProps {
  result: VerifyResult;
  hasTrustBundle: boolean;
  snapshotSize?: number;
  snapshotTime?: string;
  lang: Lang;
}

export function VerifyResultHero({
  result,
  hasTrustBundle,
  snapshotSize,
  snapshotTime,
  lang,
}: VerifyResultHeroProps) {
  const t = VERIFY_I18N[lang];
  const { state, reason, nextStep } = classifyVerifyOutcome(result, hasTrustBundle);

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
            <p className="text-sm sm:text-base font-medium">
              {typeof snapshotSize === "number" ? `Log snapshot #${snapshotSize}` : "Log snapshot unavailable"}
              {snapshotTime ? ` · ${snapshotTime}` : ""}
            </p>
          </div>
        </div>
        <StatusPill tone="info">{t.offlineBadge}</StatusPill>
      </div>

      <p className="text-sm sm:text-base leading-relaxed">{reason}</p>
      {nextStep ? <p className="text-sm font-medium">Next step: {nextStep}</p> : null}
    </div>
  );
}
