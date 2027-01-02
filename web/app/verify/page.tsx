"use client";

import React, { useEffect, useRef, useState } from "react";
import { HonestyPanel } from "@/components/HonestyPanel";
import { useLanguage } from "@/components/LanguageProvider";
import { QrScanner } from "@/components/QrScanner";
import { VerifyResultHero, classifyVerifyOutcome } from "@/components/VerifyResultHero";
import {
  Button,
  Callout,
  CameraIcon,
  Card,
  CheckCircleIcon,
  CopyButton,
  Disclosure,
  FileTextIcon,
  InfoPopover,
  PrinterIcon,
  RefreshIcon,
  StatusPill,
  Tabs,
  UploadIcon,
  XCircleIcon,
  useToast,
} from "@/components/ui";
import { VERIFY_I18N } from "@/lib/i18n";
import { VERIFY_EXTRA_I18N } from "@/lib/i18nCommon";
import { decodePackage, verifyPackage, type IssuerKeyInfo, type VerifyResult } from "@/lib/verify";
import { Stamp, VerifyForm } from "@/src/components";
import SAMPLE_PROOF_PKG from "@/e2e/fixtures/proof_package.json";
import SAMPLE_TRUST_BUNDLE from "@/e2e/fixtures/trust_bundle.json";

const MAX_PROOF_BYTES = 20 * 1024;

interface TrustBundle {
  log_pub: string;
  log_pub_fingerprint?: string;
  generated_at?: string;
  bundle_checkpoint_size?: number;
  issuer_keys?: Record<string, IssuerKeyInfo>;
  issuer_pubs?: Record<string, string>;
  witness_pubs?: Record<string, string>;
  witness_threshold?: number;
  checkpoint?: Record<string, unknown>;
}

interface OnlineCheckResult {
  ref: string;
  entries: Array<Record<string, unknown>>;
  latest_checkpoint: Record<string, unknown>;
  consistent: boolean | null;
}

export default function VerifyPage() {
  const { lang } = useLanguage();
  const { pushToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [tab, setTab] = useState<"qr" | "upload" | "paste">("paste");
  const [rawInput, setRawInput] = useState("");
  const [dragging, setDragging] = useState(false);
  const [trustBundle, setTrustBundle] = useState<TrustBundle | null>(null);
  const [effectiveHasBundle, setEffectiveHasBundle] = useState(false);
  const [usingSampleBundle, setUsingSampleBundle] = useState(false);
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [parsedPkg, setParsedPkg] = useState<Record<string, unknown> | null>(null);
  const [parseErrorKey, setParseErrorKey] = useState<"empty" | "tooLarge" | "fileTooLarge" | "parse" | null>(null);
  const [onlineResult, setOnlineResult] = useState<OnlineCheckResult | null>(null);
  const [onlineError, setOnlineError] = useState(false);
  const [onlineLoading, setOnlineLoading] = useState(false);

  const t = VERIFY_I18N[lang];
  const v = VERIFY_EXTRA_I18N[lang];

  useEffect(() => {
    fetch("/trust.json")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && data.log_pub) {
          setTrustBundle(data as TrustBundle);
        }
      })
      .catch(() => {
        // Offline without cached trust bundle is handled calmly as a caveat
      });
  }, []);

  function runOfflineVerify(text: string, overrideBundle?: TrustBundle | null) {
    setParseErrorKey(null);
    setOnlineResult(null);
    setOnlineError(false);
    const trimmed = text.trim();
    if (!trimmed) {
      setParseErrorKey("empty");
      setResult(null);
      return;
    }
    if (new TextEncoder().encode(trimmed).length > MAX_PROOF_BYTES) {
      setParseErrorKey("tooLarge");
      setParsedPkg(null);
      setResult(null);
      return;
    }
    const activeBundle = overrideBundle !== undefined ? overrideBundle : trustBundle;
    setUsingSampleBundle(overrideBundle !== undefined && overrideBundle !== null);
    try {
      const pkg = trimmed.startsWith("PSP1:")
        ? decodePackage(trimmed)
        : (JSON.parse(trimmed) as Record<string, unknown>);
      setParsedPkg(pkg);
      setEffectiveHasBundle(Boolean(activeBundle));
      const res = verifyPackage(
        pkg,
        activeBundle
          ? {
              trustedLogPub: activeBundle.log_pub,
              ...(activeBundle.issuer_keys
                ? {
                    trustedIssuerKeys: activeBundle.issuer_keys,
                    bundleCheckpointSize: activeBundle.bundle_checkpoint_size,
                  }
                : activeBundle.issuer_pubs
                  ? { trustedIssuerPubs: activeBundle.issuer_pubs }
                  : {}),
              ...(activeBundle.witness_pubs &&
              Array.isArray(pkg.witness_cosignatures) &&
              pkg.witness_cosignatures.length > 0
                ? {
                    trustedWitnessPubs: activeBundle.witness_pubs,
                    witnessThreshold: activeBundle.witness_threshold,
                  }
                : {}),
            }
          : {},
      );
      setResult(res);
    } catch {
      setParsedPkg(null);
      setResult(null);
      setParseErrorKey("parse");
    }
  }

  function loadSampleProof(kind: "valid" | "tampered" | "no-bundle") {
    const pkg = structuredClone(SAMPLE_PROOF_PKG) as Record<string, unknown>;
    if (kind === "tampered") {
      (pkg.record as Record<string, unknown>).holder = "Tampered Holder";
    }
    const serialized = JSON.stringify(pkg, null, 2);
    setTab("paste");
    setRawInput(serialized);
    if (kind === "no-bundle") {
      runOfflineVerify(serialized, null);
    } else {
      runOfflineVerify(serialized, SAMPLE_TRUST_BUNDLE as TrustBundle);
    }
  }

  async function processFile(file: File) {
    if (file.size > MAX_PROOF_BYTES) {
      setParseErrorKey("fileTooLarge");
      setParsedPkg(null);
      setResult(null);
      return;
    }
    const text = await file.text();
    setRawInput(text);
    runOfflineVerify(text);
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    await processFile(file);
  }

  async function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) await processFile(file);
  }

  function handleReset() {
    setRawInput("");
    setResult(null);
    setParsedPkg(null);
    setParseErrorKey(null);
    setOnlineResult(null);
    setOnlineError(false);
    setUsingSampleBundle(false);
  }

  async function handleCheckOnline() {
    if (!parsedPkg) return;
    const entry = parsedPkg.entry as Record<string, unknown> | undefined;
    const cp = parsedPkg.checkpoint as Record<string, unknown> | undefined;
    const ref = entry?.ref;
    const size = cp?.size;
    const root = cp?.root;
    if (typeof ref !== "string" || typeof size !== "number" || typeof root !== "string") return;

    setOnlineLoading(true);
    setOnlineError(false);
    try {
      const params = new URLSearchParams({
        ref,
        cp_size: String(size),
        cp_root: root,
      });
      const resp = await fetch(`/api/log/check-online?${params.toString()}`);
      if (!resp.ok) {
        throw new Error("Could not reach the Trust Log for online status.");
      }
      setOnlineResult((await resp.json()) as OnlineCheckResult);
      pushToast({
        tone: "info",
        title: lang === "hi" ? "ऑनलाइन लॉग जांच पूरी हुई" : lang === "mr" ? "ऑनलाइन लॉग तपासणी पूर्ण" : "Online log check complete",
      });
    } catch {
      setOnlineError(true);
    } finally {
      setOnlineLoading(false);
    }
  }

  const parseError =
    parseErrorKey === "empty"
      ? v.emptyInputErr
      : parseErrorKey === "tooLarge"
        ? v.inputTooLargeErr
        : parseErrorKey === "fileTooLarge"
          ? v.fileTooLarge
          : parseErrorKey === "parse"
            ? v.parseErr
            : null;

  const cpObj = parsedPkg?.checkpoint as Record<string, unknown> | undefined;
  const entryObj = parsedPkg?.entry as Record<string, unknown> | undefined;
  const snapshotSize = typeof cpObj?.size === "number" ? cpObj.size : undefined;
  const snapshotTime = typeof cpObj?.time === "string" ? cpObj.time : undefined;
  const proofArr = Array.isArray(parsedPkg?.proof) ? parsedPkg.proof : [];

  const checkEntries: Array<[keyof VerifyResult["checks"], string]> = [
    ["commitment", t.checks.commitment],
    ["entry_structure", t.checks.entry_structure],
    ["issuer_sig", t.checks.issuer_sig],
    ["checkpoint_sig", t.checks.checkpoint_sig],
    ["index_bounds", t.checks.index_bounds],
    ["inclusion_proof", t.checks.inclusion_proof],
  ];

  // Summary contains NO record contents and NO salt
  const shareSummary = result
    ? (() => {
        const outcome = classifyVerifyOutcome(result, effectiveHasBundle, lang);
        return [
          v.summaryTitle,
          `${v.summaryResultPrefix}: ${outcome.state.toUpperCase()} — ${outcome.reason}`,
          `${v.summarySnapshotPrefix}: #${snapshotSize ?? "?"} (${snapshotTime ?? "unknown"})`,
          `${v.summaryKeyStatusPrefix}: ${result.key_status}`,
          v.summaryNote,
        ].join("\n");
      })()
    : "";

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--line)] pb-6">
        <div className="space-y-2">
          <p className="no-print text-sm font-semibold text-[var(--accent-ink)] border-l-2 border-[var(--accent)] pl-3">
            {v.eyebrow}
          </p>
          <h1 className="font-serif-heading text-3xl sm:text-4xl font-bold text-[var(--ink)]">
            {t.title}
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] prose-measure">
            {t.subtitle}
          </p>
        </div>
        <div className="no-print">
          <Stamp label={v.stamp} />
        </div>
      </div>

      {/* 3-step mini guide */}
      <ol
        aria-label={v.stepsAria}
        className="no-print grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm"
      >
        {t.miniGuide.map((stepLabel) => (
          <li
            key={stepLabel}
            className="rounded-[2px] border border-[var(--line)] ps-accent-left bg-[var(--card)] px-4 py-3 font-semibold text-[var(--ink)]"
          >
            {stepLabel}
          </li>
        ))}
      </ol>

      {/* Always-visible calm Honesty Panel (included in print sheet) */}
      <HonestyPanel lang={lang} />

      {/* Local trust bundle status strip */}
      <div className="no-print rounded-[2px] border border-[var(--line)] bg-[var(--subtle)] px-4 py-3 text-sm text-[var(--text-secondary)] flex flex-wrap items-center justify-between gap-2">
        {trustBundle ? (
          <>
            <span>
              <strong className="text-[var(--ink)]">{v.bundleLoadedPrefix}</strong> {v.bundleLogKey}{" "}
              <code className="font-mono text-xs bg-[var(--card)] text-[var(--ink)] px-2 py-0.5 rounded-[2px] border border-[var(--line)]">
                {trustBundle.log_pub_fingerprint || trustBundle.log_pub.slice(0, 16)}
              </code>
            </span>
            {trustBundle.generated_at ? (
              <span className="text-xs text-[var(--muted)]">
                {v.bundleUpdated} {trustBundle.generated_at}
              </span>
            ) : null}
          </>
        ) : usingSampleBundle ? (
          <span>
            <strong className="text-[var(--ink)]">
              {lang === "hi"
                ? "सिंथेटिक सैंपल कुंजी सूची सक्रिय:"
                : lang === "mr"
                  ? "सिंथेटिक नमुना किल्ली यादी सक्रिय:"
                  : "Synthetic sample trusted list active:"}
            </strong>{" "}
            {lang === "hi"
              ? "लोड किए गए सैंपल प्रूफ़ को बंडल की गई सिंथेटिक कुंजियों से जांचा जा रहा है।"
              : lang === "mr"
                ? "लोड केलेला नमुना पुरावा बंडल केलेल्या सिंथेटिक किल्ल्यांशी तपासला जात आहे."
                : "verifying the loaded sample proof against the bundled synthetic fixture keys."}
          </span>
        ) : (
          <span>
            <strong className="text-[var(--accent-ink)]">{v.noBundleStrong}</strong> {v.noBundleText}
          </span>
        )}
      </div>

      {/* Primary proof-package verifier card (hidden in print) */}
      <Card as="section" className="no-print space-y-5 ps-offset-shadow">
        <div className="space-y-1">
          <h2 className="font-serif-heading text-xl font-bold text-[var(--ink)]">
            {v.cardTitle}
          </h2>
          <p className="text-sm text-[var(--muted)]">
            {v.cardDesc}
          </p>
        </div>

        <Tabs
          ariaLabel={v.tabAria}
          activeTab={tab}
          onChange={setTab}
          tabs={[
            { id: "qr", label: t.scanQrTab, icon: <CameraIcon size={18} /> },
            { id: "upload", label: t.uploadTab, icon: <UploadIcon size={18} /> },
            { id: "paste", label: t.pasteTab, icon: <FileTextIcon size={18} /> },
          ]}
        />

        {tab === "qr" ? (
          <QrScanner
            onDecoded={(decodedText) => {
              setRawInput(decodedText);
              setTab("paste");
              runOfflineVerify(decodedText);
            }}
          />
        ) : null}

        {tab === "upload" ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => void handleDrop(e)}
            className={`rounded-[2px] border-2 border-dashed p-6 sm:p-10 text-center space-y-4 transition-colors duration-150 ${
              dragging
                ? "border-[var(--accent)] bg-[var(--subtle)]"
                : "border-[var(--line-strong)] bg-[var(--bg)]"
            }`}
          >
            <UploadIcon size={32} className="mx-auto text-[var(--ink)]" />
            <div className="space-y-1">
              <p className="text-base font-semibold text-[var(--ink)]">
                {v.dropTitle}
              </p>
              <p className="text-sm text-[var(--muted)]">
                {v.dropSub}
              </p>
            </div>
            <input
              ref={fileInputRef}
              id="proof-file"
              type="file"
              accept=".json,application/json"
              aria-label={v.chooseFileAria}
              onChange={(e) => void handleFileUpload(e)}
              className="sr-only"
            />
            <Button
              variant="secondary"
              size="lg"
              onClick={() => fileInputRef.current?.click()}
            >
              <UploadIcon size={18} />
              <span>{v.chooseFile}</span>
            </Button>
          </div>
        ) : null}

        {tab === "paste" ? (
          <div className="space-y-3.5">
            <label htmlFor="proof-input" className="block text-sm sm:text-base font-semibold text-[var(--ink)]">
              {v.proofInputLabel}
            </label>
            <textarea
              id="proof-input"
              rows={6}
              value={rawInput}
              onChange={(e) => setRawInput(e.target.value)}
              placeholder={v.proofInputPlaceholder}
              className="w-full rounded-[2px] border border-[var(--line-strong)] p-3.5 font-mono text-sm text-[var(--ink)] bg-[var(--bg-input)] placeholder:text-[var(--muted)]"
            />
            <div className="flex flex-wrap items-center gap-2.5">
              <Button variant="primary" size="lg" onClick={() => runOfflineVerify(rawInput)}>
                {t.verifyButton}
              </Button>
              {rawInput ? (
                <Button variant="ghost" onClick={handleReset}>
                  {v.clearBtn}
                </Button>
              ) : null}
            </div>
            <div className="pt-3 border-t border-[var(--line)] flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mr-1">
                {v.quickSamplesLabel}
              </span>
              <button
                type="button"
                onClick={() => loadSampleProof("valid")}
                className="min-h-[36px] px-3 py-1.5 rounded-lg border border-[var(--status-success-border)] bg-[var(--status-success-bg)] text-[var(--status-success-text)] text-xs font-semibold hover:opacity-90 active:scale-[0.97] transition-all cursor-pointer"
              >
                {v.sampleValid}
              </button>
              <button
                type="button"
                onClick={() => loadSampleProof("tampered")}
                className="min-h-[36px] px-3 py-1.5 rounded-lg border border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] text-[var(--status-danger-text)] text-xs font-semibold hover:opacity-90 active:scale-[0.97] transition-all cursor-pointer"
              >
                {v.sampleTampered}
              </button>
              <button
                type="button"
                onClick={() => loadSampleProof("no-bundle")}
                className="min-h-[36px] px-3 py-1.5 rounded-lg border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] text-[var(--status-warning-text)] text-xs font-semibold hover:opacity-90 active:scale-[0.97] transition-all cursor-pointer"
              >
                {v.sampleNoBundle}
              </button>
            </div>
          </div>
        ) : null}

        {parseError ? <Callout tone="danger">{parseError}</Callout> : null}
      </Card>

      {/* Verification results */}
      {result ? (
        <section aria-live="polite" className="space-y-5">
          <VerifyResultHero
            result={result}
            hasTrustBundle={effectiveHasBundle}
            snapshotSize={snapshotSize}
            snapshotTime={snapshotTime}
            issuerDept={typeof entryObj?.dept === "string" ? entryObj.dept : undefined}
            entryKind={typeof entryObj?.kind === "string" ? entryObj.kind : undefined}
            entryVersion={typeof entryObj?.version === "number" ? entryObj.version : undefined}
            lang={lang}
          />

          <p className="print-only text-sm font-medium text-[var(--ink)] pt-2 border-t border-[var(--line)]">
            {t.printDeviceLine}
          </p>

          <div className="no-print flex flex-wrap items-center gap-3">
            <Button variant="secondary" onClick={handleReset}>
              <RefreshIcon size={16} />
              <span>{t.verifyAnotherButton}</span>
            </Button>
            <CopyButton
              text={shareSummary}
              label={t.copySummaryButton}
              copiedLabel={t.summaryCopied}
            />
            <Button variant="secondary" onClick={() => window.print()}>
              <PrinterIcon size={16} />
              <span>{t.printResultButton}</span>
            </Button>
          </div>

          <Card className="no-print space-y-3 bg-[var(--subtle)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-serif-heading text-lg font-bold text-[var(--ink)]">
                  {v.onlineCardTitle}
                </h3>
                <p className="text-sm text-[var(--muted)]">
                  {v.onlineCardDesc}
                </p>
              </div>
              <Button
                variant="secondary"
                loading={onlineLoading}
                loadingText={v.onlineLoadingText}
                onClick={() => void handleCheckOnline()}
              >
                {t.checkOnlineButton}
              </Button>
            </div>

            {onlineError ? <Callout tone="warning">{v.onlineErr}</Callout> : null}

            {onlineResult ? (
              <div className="rounded-[2px] border border-[var(--line)] bg-[var(--card)] p-4 text-sm space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[var(--ink)]">
                    {v.onlineHistoryFor} <code className="font-mono">{onlineResult.ref}</code>
                  </span>
                  <StatusPill
                    tone={
                      onlineResult.entries.some((e) => e.kind === "revoke")
                        ? "danger"
                        : onlineResult.entries.some((e) => e.kind === "correct")
                          ? "warning"
                          : "success"
                    }
                  >
                    {onlineResult.entries.some((e) => e.kind === "revoke")
                      ? v.onlineRevoked
                      : onlineResult.entries.some((e) => e.kind === "correct")
                        ? v.onlineVersions(onlineResult.entries.length)
                        : v.onlineLatest}
                  </StatusPill>
                </div>
                <p className="text-[var(--text-secondary)]">
                  <strong>{v.onlineAppendProofLabel}</strong>{" "}
                  {onlineResult.consistent === true
                    ? v.onlineConsistentTrue
                    : onlineResult.consistent === false
                      ? v.onlineConsistentFalse
                      : v.onlineConsistentNull}
                </p>
              </div>
            ) : null}
          </Card>

          <div className="no-print">
            <Disclosure label={v.techShow} hideLabel={v.techHide}>
              <div className="space-y-4">
                <h3 className="font-serif-heading text-lg font-bold text-[var(--ink)]">
                  {v.whatCheckedTitle}
                </h3>

                <ul className="divide-y divide-[var(--line)]">
                  {checkEntries.map(([key, label]) => {
                    const ok = result.checks[key] === true;
                    return (
                      <li key={key} className="py-3 flex items-center justify-between gap-3 text-sm sm:text-base">
                        <span className="flex items-center gap-2.5 min-w-0 text-[var(--ink)]">
                          {ok ? (
                            <CheckCircleIcon size={20} className="text-[var(--verified)]" />
                          ) : (
                            <XCircleIcon size={20} className="text-[var(--status-danger-text)]" />
                          )}
                          <span>
                            {label}
                            {key === "commitment" ? (
                              <span className="no-print">
                                <InfoPopover
                                  term={v.commitmentTerm}
                                  explanation={v.commitmentExp}
                                  technicalTerm={v.commitmentTech}
                                />
                              </span>
                            ) : null}
                            {key === "inclusion_proof" ? (
                              <span className="no-print">
                                <InfoPopover
                                  term={v.inclusionTerm}
                                  explanation={v.inclusionExp}
                                  technicalTerm={v.inclusionTech}
                                />
                              </span>
                            ) : null}
                          </span>
                        </span>
                        <StatusPill tone={ok ? "success" : "danger"}>{ok ? v.passed : v.failed}</StatusPill>
                      </li>
                    );
                  })}
                </ul>

                <div className="rounded-[2px] border border-[var(--line)] bg-[var(--subtle)] p-4 space-y-1.5 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[var(--ink)]">{t.keyStatusLabel}</span>
                    <StatusPill
                      tone={
                        result.key_status === "active_at_log_index" && !result.key_history_outdated
                          ? "success"
                          : result.key_status === "revoked_before_entry" || result.key_status === "not_yet_enrolled"
                            ? "danger"
                            : "warning"
                      }
                    >
                      {result.key_status === "active_at_log_index"
                        ? v.keyPillActive
                        : result.key_status === "suspect_window"
                          ? v.keyPillReview
                          : result.key_status === "unknown"
                            ? v.keyPillNotChecked
                            : v.keyPillRejected}
                    </StatusPill>
                  </div>
                  <p className="text-[var(--text-secondary)]">{t.keyStatusMeanings[result.key_status]}</p>
                  {result.key_history_outdated ? (
                    <p className="font-medium text-[var(--amber-text)]">{t.keyHistoryOutdated}</p>
                  ) : null}
                </div>

                <div className="rounded-[2px] border border-[var(--line)] bg-[var(--subtle)] p-4 space-y-1 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[var(--ink)]">
                      {v.witnessTitle}
                      <span className="no-print">
                        <InfoPopover
                          term={v.witnessTerm}
                          explanation={v.witnessExp}
                          technicalTerm={v.witnessTech}
                        />
                      </span>
                    </span>
                    <StatusPill
                      tone={
                        result.witness_quorum_detail
                          ? result.checks.witness_quorum
                            ? "success"
                            : "neutral"
                          : "neutral"
                      }
                    >
                      {result.witness_quorum_detail
                        ? v.witnessAgreed(result.witness_quorum_detail.valid, result.witness_quorum_detail.threshold)
                        : v.witnessNotIncluded}
                    </StatusPill>
                  </div>
                  <p className="text-[var(--muted)]">
                    {result.witness_quorum_detail ? v.witnessCheckedDesc : v.witnessOptionalDesc}
                  </p>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-xs sm:text-sm pt-2 border-t border-[var(--line)]">
                  <div>
                    <dt className="font-semibold text-[var(--ink)]">{v.techRef}</dt>
                    <dd className="font-mono break-all text-[var(--text-secondary)]">{String(entryObj?.ref ?? "—")}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[var(--ink)]">{v.techDeptKey}</dt>
                    <dd className="font-mono break-all text-[var(--text-secondary)]">
                      {String(entryObj?.dept ?? "—")} / {String(entryObj?.key_id ?? "—")}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[var(--ink)]">{v.techCommitment}</dt>
                    <dd className="font-mono break-all text-[var(--text-secondary)]">{String(entryObj?.commitment ?? "—")}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[var(--ink)]">{v.techRoot}</dt>
                    <dd className="font-mono break-all text-[var(--text-secondary)]">{String(cpObj?.root ?? "—")}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[var(--ink)]">{v.techProofLen}</dt>
                    <dd className="font-mono text-[var(--text-secondary)]">{v.techHashNodes(proofArr.length)}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[var(--ink)]">{v.techKeyStatus}</dt>
                    <dd className="font-mono text-[var(--text-secondary)]">{result.key_status}</dd>
                  </div>
                </dl>
              </div>
            </Disclosure>
          </div>
        </section>
      ) : null}

      {/* Direct Record Hash Lookup with drag-and-drop & Copy Proof */}
      <section aria-labelledby="hash-lookup-heading" className="no-print space-y-4 pt-4 border-t border-[var(--line)]">
        <div className="space-y-1">
          <h2 id="hash-lookup-heading" className="font-serif-heading text-2xl font-bold text-[var(--ink)]">
            {v.hashLookupTitle}
          </h2>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] prose-measure">
            {v.hashLookupLead}
          </p>
        </div>
        <VerifyForm enableDrop allowLiveFallback />
      </section>
    </div>
  );
}
