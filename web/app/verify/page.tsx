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
import { decodePackage, verifyPackage, type IssuerKeyInfo, type VerifyResult } from "@/lib/verify";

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
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [parsedPkg, setParsedPkg] = useState<Record<string, unknown> | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [onlineResult, setOnlineResult] = useState<OnlineCheckResult | null>(null);
  const [onlineError, setOnlineError] = useState<string | null>(null);
  const [onlineLoading, setOnlineLoading] = useState(false);

  const t = VERIFY_I18N[lang];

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

  function runOfflineVerify(text: string) {
    setParseError(null);
    setOnlineResult(null);
    setOnlineError(null);
    const trimmed = text.trim();
    if (!trimmed) {
      setParseError("Paste a proof package (JSON or PSP1: text), upload a .proof.json file, or scan a QR code.");
      setResult(null);
      return;
    }
    if (new TextEncoder().encode(trimmed).length > MAX_PROOF_BYTES) {
      setParseError("This proof is larger than the 20 KB limit. Please upload a valid Pramansetu .proof.json file.");
      setParsedPkg(null);
      setResult(null);
      return;
    }
    try {
      const pkg = trimmed.startsWith("PSP1:")
        ? decodePackage(trimmed)
        : (JSON.parse(trimmed) as Record<string, unknown>);
      setParsedPkg(pkg);
      const res = verifyPackage(
        pkg,
        trustBundle
          ? {
              trustedLogPub: trustBundle.log_pub,
              ...(trustBundle.issuer_keys
                ? {
                    trustedIssuerKeys: trustBundle.issuer_keys,
                    bundleCheckpointSize: trustBundle.bundle_checkpoint_size,
                  }
                : trustBundle.issuer_pubs
                  ? { trustedIssuerPubs: trustBundle.issuer_pubs }
                  : {}),
              ...(trustBundle.witness_pubs &&
              Array.isArray(pkg.witness_cosignatures) &&
              pkg.witness_cosignatures.length > 0
                ? {
                    trustedWitnessPubs: trustBundle.witness_pubs,
                    witnessThreshold: trustBundle.witness_threshold,
                  }
                : {}),
            }
          : {},
      );
      setResult(res);
    } catch {
      setParsedPkg(null);
      setResult(null);
      setParseError(
        "We could not read that proof format. Check that you copied the complete PSP1: text or .proof.json file and try again.",
      );
    }
  }

  async function processFile(file: File) {
    if (file.size > MAX_PROOF_BYTES) {
      setParseError("That file is larger than 20 KB. Please choose a Pramansetu .proof.json file.");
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
    setParseError(null);
    setOnlineResult(null);
    setOnlineError(null);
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
    setOnlineError(null);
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
      pushToast({ tone: "info", title: "Online log check complete" });
    } catch {
      setOnlineError("Could not reach the Trust Log right now. Your offline result above is still valid on this device.");
    } finally {
      setOnlineLoading(false);
    }
  }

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
        const outcome = classifyVerifyOutcome(result, Boolean(trustBundle));
        return [
          "Pramansetu Verification Summary",
          `Result: ${outcome.state.toUpperCase()} — ${outcome.reason}`,
          `Log snapshot: #${snapshotSize ?? "?"} (${snapshotTime ?? "unknown"})`,
          `Key status: ${result.key_status}`,
          "Note: Proves logged and unchanged since snapshot; does not prove contents are factually true.",
        ].join("\n");
      })()
    : "";

  return (
    <div className="space-y-6 ps-animate-in">
      <div className="space-y-2">
        <h1 className="font-serif-heading text-3xl sm:text-4xl font-bold text-[#131A2E]">{t.title}</h1>
        <p className="text-base text-[#334155] max-w-2xl">{t.subtitle}</p>
      </div>

      {/* 3-step mini guide */}
      <ol
        aria-label="Verification steps"
        className="no-print grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm"
      >
        {t.miniGuide.map((stepLabel) => (
          <li
            key={stepLabel}
            className="rounded-[10px] border border-[#D5DCE6] bg-[#F8FAFC] px-4 py-2.5 font-semibold text-[#131A2E]"
          >
            {stepLabel}
          </li>
        ))}
      </ol>

      {/* Always-visible calm Honesty Panel (included in print sheet) */}
      <HonestyPanel lang={lang} />

      {/* Local trust bundle status strip */}
      <div className="no-print rounded-[10px] border border-[#D5DCE6] bg-[#F8FAFC] px-4 py-2.5 text-sm text-[#334155] flex flex-wrap items-center justify-between gap-2">
        {trustBundle ? (
          <>
            <span>
              <strong className="text-[#131A2E]">Local trusted list loaded:</strong> log key{" "}
              <code className="font-mono text-xs bg-white px-1.5 py-0.5 rounded border border-[#D5DCE6]">
                {trustBundle.log_pub_fingerprint || trustBundle.log_pub.slice(0, 16)}
              </code>
            </span>
            {trustBundle.generated_at ? (
              <span className="text-xs text-[#475569]">Updated {trustBundle.generated_at}</span>
            ) : null}
          </>
        ) : (
          <span>
            <strong className="text-[var(--amber-text)]">No local trusted list loaded.</strong> Offline checks will still run,
            with a caveat that keys came from the proof itself.
          </span>
        )}
      </div>

      {/* Primary input card (hidden in print) */}
      <Card as="section" className="no-print space-y-5">
        <Tabs
          ariaLabel="Choose how to provide a proof"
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
            className={`rounded-[12px] border-2 border-dashed p-6 sm:p-10 text-center space-y-4 transition-colors duration-150 ${
              dragging ? "border-[#131A2E] bg-[#EFF6FF]" : "border-[#94A3B8] bg-[#F8FAFC]"
            }`}
          >
            <UploadIcon size={32} className="mx-auto text-[#131A2E]" />
            <div className="space-y-1">
              <p className="text-base font-semibold text-[#131A2E]">
                Drop a .proof.json file here, or choose a file from your device
              </p>
              <p className="text-sm text-[#475569]">Maximum file size: 20 KB. Checked locally without uploading.</p>
            </div>
            <input
              ref={fileInputRef}
              id="proof-file"
              type="file"
              accept=".json,application/json"
              aria-label="Choose a .proof.json file"
              onChange={(e) => void handleFileUpload(e)}
              className="sr-only"
            />
            <Button
              variant="secondary"
              size="lg"
              onClick={() => fileInputRef.current?.click()}
            >
              <UploadIcon size={18} />
              <span>Choose .proof.json file</span>
            </Button>
          </div>
        ) : null}

        {tab === "paste" ? (
          <div className="space-y-3">
            <label htmlFor="proof-input" className="block text-base font-semibold text-[#131A2E]">
              Proof text (PSP1: code or .proof.json)
            </label>
            <textarea
              id="proof-input"
              rows={5}
              value={rawInput}
              onChange={(e) => setRawInput(e.target.value)}
              placeholder='Paste "PSP1:..." or { "record": ..., "salt": ... }'
              className="w-full rounded-[8px] border border-[#94A3B8] p-3 font-mono text-sm text-[#131A2E] bg-white"
            />
            <div className="flex flex-wrap gap-3">
              <Button variant="primary" size="lg" onClick={() => runOfflineVerify(rawInput)}>
                {t.verifyButton}
              </Button>
              {rawInput ? (
                <Button variant="ghost" onClick={handleReset}>
                  Clear
                </Button>
              ) : null}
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
            hasTrustBundle={Boolean(trustBundle)}
            snapshotSize={snapshotSize}
            snapshotTime={snapshotTime}
            lang={lang}
          />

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

          <Card className="space-y-4">
            <h3 className="font-serif-heading text-xl font-bold text-[#131A2E]">
              What was checked on your device
            </h3>

            <ul className="divide-y divide-[#E2E8F0]">
              {checkEntries.map(([key, label]) => {
                const ok = result.checks[key] === true;
                return (
                  <li key={key} className="py-2.5 flex items-center justify-between gap-3 text-sm sm:text-base">
                    <span className="flex items-center gap-2.5 min-w-0">
                      {ok ? (
                        <CheckCircleIcon size={20} className="text-[var(--green-text)]" />
                      ) : (
                        <XCircleIcon size={20} className="text-[#991B1B]" />
                      )}
                      <span>
                        {label}
                        {key === "commitment" ? (
                          <span className="no-print">
                            <InfoPopover
                              term="Record fingerprint"
                              explanation="A unique digital fingerprint computed from your record and a secret random salt so private details stay off the public log."
                              technicalTerm="SHA-256 salted commitment"
                            />
                          </span>
                        ) : null}
                        {key === "inclusion_proof" ? (
                          <span className="no-print">
                            <InfoPopover
                              term="Proof this record is in the log"
                              explanation="A compact mathematical path linking your record fingerprint up to the signed log snapshot."
                              technicalTerm="RFC 9162 Merkle inclusion proof"
                            />
                          </span>
                        ) : null}
                      </span>
                    </span>
                    <StatusPill tone={ok ? "success" : "danger"}>{ok ? "Passed" : "Failed"}</StatusPill>
                  </li>
                );
              })}
            </ul>

            {/* Key status (separate calm line) */}
            <div className="rounded-[10px] border border-[#D5DCE6] bg-[#F8FAFC] p-4 space-y-1.5 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-[#131A2E]">{t.keyStatusLabel}</span>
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
                    ? "Active key"
                    : result.key_status === "suspect_window"
                      ? "Needs review"
                      : result.key_status === "unknown"
                        ? "Not checked"
                        : "Rejected key"}
                </StatusPill>
              </div>
              <p className="text-[#334155]">{t.keyStatusMeanings[result.key_status]}</p>
              {result.key_history_outdated ? (
                <p className="font-medium text-[var(--amber-text)]">{t.keyHistoryOutdated}</p>
              ) : null}
            </div>

            {/* Independent witnesses (optional, neutral when absent) */}
            <div className="rounded-[10px] border border-[#D5DCE6] bg-[#F8FAFC] p-4 space-y-1 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-[#131A2E]">
                  Independent witnesses agree (optional)
                  <span className="no-print">
                    <InfoPopover
                      term="Independent witnesses"
                      explanation="Separate observers that co-sign log snapshots to prevent the log from showing different histories to different people."
                      technicalTerm="witness_quorum"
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
                    ? `${result.witness_quorum_detail.valid} of ${result.witness_quorum_detail.threshold} agreed`
                    : "Not included (optional)"}
                </StatusPill>
              </div>
              <p className="text-[#475569]">
                {result.witness_quorum_detail
                  ? "Optional witness co-signatures were checked against the local trusted list."
                  : "Witness co-signatures are optional; their absence does not mean a check failed."}
              </p>
            </div>

            {/* Print-only device line */}
            <p className="print-only text-sm font-medium text-[#131A2E] pt-2 border-t border-[#E2E8F0]">
              {t.printDeviceLine}
            </p>

            {/* Technical details behind Disclosure (hidden when printing) */}
            <div className="no-print">
              <Disclosure label="Show technical details" hideLabel="Hide technical details">
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs sm:text-sm">
                  <div>
                    <dt className="font-semibold text-[#131A2E]">Record reference</dt>
                    <dd className="font-mono break-all">{String(entryObj?.ref ?? "—")}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#131A2E]">Department &amp; key ID</dt>
                    <dd className="font-mono break-all">
                      {String(entryObj?.dept ?? "—")} / {String(entryObj?.key_id ?? "—")}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#131A2E]">Record fingerprint (SHA-256 commitment)</dt>
                    <dd className="font-mono break-all">{String(entryObj?.commitment ?? "—")}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#131A2E]">Log snapshot root</dt>
                    <dd className="font-mono break-all">{String(cpObj?.root ?? "—")}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#131A2E]">Inclusion proof length</dt>
                    <dd className="font-mono">{proofArr.length} hash node(s)</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#131A2E]">Key status code</dt>
                    <dd className="font-mono">{result.key_status}</dd>
                  </div>
                </dl>
              </Disclosure>
            </div>
          </Card>

          {/* Clearly separated optional online check (hidden when printing) */}
          <Card className="no-print space-y-3 bg-[#F8FAFC]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-serif-heading text-lg font-bold text-[#131A2E]">
                  Check online for newer updates (optional)
                </h3>
                <p className="text-sm text-[#475569]">
                  Uses the network to check if a newer correction or revocation was logged after this snapshot, and asks for proof the log was only added to.
                </p>
              </div>
              <Button
                variant="secondary"
                loading={onlineLoading}
                loadingText="Checking log..."
                onClick={() => void handleCheckOnline()}
              >
                {t.checkOnlineButton}
              </Button>
            </div>

            {onlineError ? <Callout tone="warning">{onlineError}</Callout> : null}

            {onlineResult ? (
              <div className="rounded-[10px] border border-[#D5DCE6] bg-white p-4 text-sm space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[#131A2E]">
                    Log history for <code className="font-mono">{onlineResult.ref}</code>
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
                      ? "Revoked in log"
                      : onlineResult.entries.some((e) => e.kind === "correct")
                        ? `${onlineResult.entries.length} versions (correction exists)`
                        : "Latest version in log"}
                  </StatusPill>
                </div>
                <p className="text-[#334155]">
                  <strong>Proof the log was only added to:</strong>{" "}
                  {onlineResult.consistent === true
                    ? "Confirmed — the latest log snapshot extends this snapshot cleanly."
                    : onlineResult.consistent === false
                      ? "Failed — the latest snapshot is not consistent with this snapshot."
                      : "Already at the latest snapshot."}
                </p>
              </div>
            ) : null}
          </Card>
        </section>
      ) : null}
    </div>
  );
}
